interface FooterProps {
  appName: string;
}

export function Footer({ appName }: FooterProps) {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <p>
        © {year} {appName} · Todos os direitos reservados.
      </p>
      <p className="footer__hint">Página oficial de download do aplicativo.</p>
    </footer>
  );
}
