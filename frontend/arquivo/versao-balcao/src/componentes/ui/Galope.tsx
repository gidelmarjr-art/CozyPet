/** O Caramelo correndo com a caixa nas costas: quatro fotos do mesmo galope, trocadas por CSS. A largura vem de quem usa. */
export const Galope = ({ parado = false, className = '' }: { parado?: boolean; className?: string }) => (
  <span aria-hidden="true" data-parado={parado} className={`galope block ${className}`}><span className="galope-quadro block" /></span>
);
