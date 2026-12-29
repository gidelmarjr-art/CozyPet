import secrets
from collections import Counter
from datetime import UTC, datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.esquemas.pedido import NovoPedido
from app.modelos import ItemPedido, Notificacao, Pedido, Produto, StatusHistorico
from app.servicos import Recusa

CAMINHO = ["recebido", "em_preparo", "saiu_para_entrega", "entregue"]
LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"  # sem I, O, 0 e 1, que se confundem
ENCERRADOS = ("entregue", "cancelado")
ENCERRADOS_NO_PAINEL = 100


def pode_mudar(de: str, para: str) -> bool:
    """Um passo por vez, e só cancela antes de sair da loja."""
    if para == "cancelado":
        return de in ("recebido", "em_preparo")
    return de in CAMINHO and CAMINHO.index(para) == CAMINHO.index(de) + 1


def _travar_produtos(banco: Session, ids: list[str]) -> dict[str, Produto]:
    # sempre na mesma ordem, para dois pedidos com os mesmos itens não travarem um ao outro
    linhas = banco.scalars(select(Produto).where(Produto.id.in_(ids)).order_by(Produto.id).with_for_update())
    return {p.id: p for p in linhas}


def _anotar(pedido: Pedido, status: str) -> list[Notificacao]:
    """Grava o status, a linha do histórico e um aviso `na_fila` por canal."""
    agora = datetime.now(UTC)
    canais = ["whatsapp", "email"] if pedido.cliente_email else ["whatsapp"]
    avisos = [Notificacao(canal=c, situacao="na_fila") for c in canais]
    pedido.status, pedido.atualizado_em = status, agora
    pedido.historico.append(StatusHistorico(status=status, em=agora, notificacoes=avisos))
    return avisos


def _codigo_livre(banco: Session) -> str:
    # o código abre uma página pública: tem de ser sorteado, nunca em sequência
    while banco.get(Pedido, codigo := "CP-" + "".join(secrets.choice(LETRAS) for _ in range(6))):
        pass
    return codigo


def criar(banco: Session, novo: NovoPedido) -> tuple[Pedido, list[int]]:
    """Devolve o pedido e os avisos que quem chamou deve pôr na fila."""
    querem: Counter[str] = Counter()
    for item in novo.itens:
        querem[item.produto_id] += item.quantidade

    produtos = _travar_produtos(banco, list(querem))
    itens = []
    for id, quantidade in querem.items():
        p = produtos.get(id)
        if not p or not p.ativo:
            raise Recusa(409, "Um dos itens saiu da loja. Confira a sacola.")
        if p.estoque < quantidade:
            raise Recusa(409, f"Só temos {p.estoque} de “{p.nome}”." if p.estoque else f"“{p.nome}” acabou.")
        p.estoque -= quantidade
        itens.append(ItemPedido(produto_id=p.id, nome=p.nome, imagem=p.imagem, preco_centavos=p.preco_centavos, quantidade=quantidade))

    pedido = Pedido(
        id=_codigo_livre(banco),
        **{f"cliente_{c}": v for c, v in novo.cliente.model_dump().items()},
        itens=itens,
        historico=[],
        total_centavos=sum(i.preco_centavos * i.quantidade for i in itens),
    )
    avisos = _anotar(pedido, "recebido")
    pedido.criado_em = pedido.atualizado_em
    banco.add(pedido)
    banco.commit()
    return pedido, [a.id for a in avisos]


def achar(banco: Session, id: str, travar: bool = False) -> Pedido:
    pedido = banco.get(Pedido, id, with_for_update=travar or None)
    if not pedido:
        raise Recusa(404, "Não achamos esse pedido. Confira o código.")
    return pedido


def listar(banco: Session) -> list[Pedido]:
    """Tudo o que está em aberto e os últimos encerrados, do mais novo para o mais antigo."""
    abertos = banco.scalars(select(Pedido).where(Pedido.status.not_in(ENCERRADOS)))
    feitos = banco.scalars(select(Pedido).where(Pedido.status.in_(ENCERRADOS)).order_by(Pedido.atualizado_em.desc()).limit(ENCERRADOS_NO_PAINEL))
    return sorted([*abertos, *feitos], key=lambda p: p.criado_em, reverse=True)


def mudar_status(banco: Session, id: str, para: str) -> tuple[Pedido, list[int]]:
    pedido = achar(banco, id, travar=True)
    if not pode_mudar(pedido.status, para):
        raise Recusa(409, "Esse pedido já mudou de status. Atualize a lista.")
    if para == "cancelado":  # a caixa não saiu da loja: os itens voltam para a prateleira
        produtos = _travar_produtos(banco, [i.produto_id for i in pedido.itens])
        for item in pedido.itens:
            if p := produtos.get(item.produto_id):
                p.estoque += item.quantidade
    avisos = _anotar(pedido, para)
    banco.commit()
    return pedido, [a.id for a in avisos]
