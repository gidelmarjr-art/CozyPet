"""Regras da loja. Não conhecem HTTP: recebem a sessão do banco e levantam `Recusa` quando não dá."""


class Recusa(Exception):
    """Um pedido que a loja não pode atender. A mensagem vai para a tela do cliente."""

    def __init__(self, codigo: int, mensagem: str):
        super().__init__(mensagem)
        self.codigo, self.mensagem = codigo, mensagem
