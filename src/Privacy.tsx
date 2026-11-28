import { LogoMark, Wordmark } from "./Logo";
import { LangSwitch, useLang, type Lang } from "./i18n";

/** Página de privacidade dentro do site. Mantenha o mesmo conteúdo de PRIVACY.md. */

type Section = { title: string; paragraphs?: string[]; items?: string[]; table?: { head: [string, string, string]; rows: [string, string, string][] } };
type Doc = { eyebrow: string; title: string; summary: string; updated: string; open: string; contact: string; contactLink: string; sections: Section[] };

const ISSUES_URL = "https://github.com/matheusassuncaoo/melodycam/issues";

const DOCS: Record<Lang, Doc> = {
  pt: {
    eyebrow: "PRIVACIDADE E LGPD",
    title: "Seu vídeo fica com você.",
    summary: "O Melodycam não grava, não envia e não armazena o seu vídeo nem dados pessoais.",
    updated: "Versão 1.0, 28 de novembro de 2026",
    open: "Abrir o instrumento",
    contact: "Dúvidas ou problemas:",
    contactLink: "abra uma issue no GitHub",
    sections: [
      { title: "O que o app faz com a câmera", items: [
        "Pede acesso à câmera somente depois do seu aceite, no aviso exibido antes da primeira ativação.",
        "Processa cada quadro no seu dispositivo, com o modelo MediaPipe Hand Landmarker rodando no navegador.",
        "Descarta o quadro logo após a leitura. Nenhuma imagem, áudio ou posição das mãos é gravada ou transmitida.",
        "Libera a câmera quando você a desliga ou fecha a página."
      ] },
      { title: "O que fica no seu navegador", paragraphs: ["Somente no armazenamento local, sem sair do dispositivo. Para apagar, limpe os dados do site nas configurações do navegador."], table: { head: ["Chave", "Conteúdo", "Para quê"], rows: [
        ["melodycam-lang", "pt ou en", "lembrar o idioma"],
        ["melodycam-calibration", "pinça aberta e fechada e alcance da mão (quatro números)", "lembrar a calibração"],
        ["melodycam-consent", "1", "lembrar que você aceitou o aviso"]
      ] } },
      { title: "O que não fazemos", items: [
        "Sem cadastro, contas, cookies, análise de uso, publicidade ou rastreadores.",
        "Sem chamadas a serviços de terceiros durante o uso: fontes e modelo de mãos são servidos pelo próprio site. Exceção técnica: se o arquivo do modelo estiver ausente (publicação incompleta), o app tenta baixá-lo de storage.googleapis.com, o que expõe o seu IP ao Google.",
        "Projetos salvos são baixados para o seu computador e não passam por servidor."
      ] },
      { title: "Hospedagem", paragraphs: ["O serviço que hospeda o site (como o GitHub Pages) pode manter registros técnicos de acesso, como o endereço IP, conforme a política dele. O Melodycam não recebe nem consulta esses registros."] },
      { title: "LGPD (Lei nº 13.709/2018)", paragraphs: [
        "A base para o acesso à câmera é o consentimento (art. 7º, I), dado antes da ativação e revogável a qualquer momento: desligue a câmera e limpe os dados do site.",
        "Como o projeto não coleta nem armazena dados pessoais, não há dados a acessar, corrigir, excluir ou portar. Este texto descreve o funcionamento técnico do software e não substitui aconselhamento jurídico."
      ] }
    ]
  },
  en: {
    eyebrow: "PRIVACY",
    title: "Your video stays with you.",
    summary: "Melodycam does not record, send or store your video or any personal data.",
    updated: "Version 1.0, November 28, 2026",
    open: "Open the instrument",
    contact: "Questions or problems:",
    contactLink: "open an issue on GitHub",
    sections: [
      { title: "What the app does with the camera", items: [
        "Asks for camera access only after you accept the notice shown before the first activation.",
        "Processes every frame on your device, with the MediaPipe Hand Landmarker model running in your browser.",
        "Discards each frame right after reading it. No image, audio or hand position is recorded or transmitted.",
        "Releases the camera when you turn it off or close the page."
      ] },
      { title: "What stays in your browser", paragraphs: ["Only in local storage, never leaving your device. To erase it, clear the site data in your browser settings."], table: { head: ["Key", "Content", "Purpose"], rows: [
        ["melodycam-lang", "pt or en", "remember the language"],
        ["melodycam-calibration", "open and closed pinch and hand reach (four numbers)", "remember the calibration"],
        ["melodycam-consent", "1", "remember that you accepted the notice"]
      ] } },
      { title: "What we do not do", items: [
        "No sign-up, accounts, cookies, analytics, ads or trackers.",
        "No calls to third-party services while you use it: fonts and the hand model are served by the site itself. Technical exception: if the model file is missing (an incomplete deployment), the app tries to download it from storage.googleapis.com, which exposes your IP to Google.",
        "Saved projects are downloaded to your computer and never pass through a server."
      ] },
      { title: "Hosting", paragraphs: ["The service hosting the site (such as GitHub Pages) may keep technical access logs, such as IP addresses, under its own policy. Melodycam does not receive or read those logs."] },
      { title: "Legal basis", paragraphs: [
        "Camera access is based on your consent, given before activation and revocable at any time: turn the camera off and clear the site data. This follows Brazil's LGPD and is consistent with GDPR principles of data minimization and local processing.",
        "Because the project collects and stores no personal data, there is nothing to access, correct, delete or port. This text describes how the software works and is not legal advice."
      ] }
    ]
  }
};

export function Privacy() {
  const { lang } = useLang();
  const doc = DOCS[lang];
  return <div className="landing legal-page">
    <div className="atmosphere" aria-hidden="true"><div className="aura aura-one" /><div className="aura aura-two" /></div>
    <header className="landing-nav glass">
      <Wordmark href="#/sobre" />
      <nav>
        <LangSwitch />
        <a className="btn primary" href="#/">{doc.open}</a>
      </nav>
    </header>
    <main className="legal">
      <div className="section-head">
        <span className="eyebrow">{doc.eyebrow}</span>
        <h1>{doc.title}</h1>
        <p>{doc.summary}</p>
        <small>{doc.updated}</small>
      </div>
      {doc.sections.map((section) => <section key={section.title} className="legal-card glass">
        <h2>{section.title}</h2>
        {section.paragraphs?.map((text) => <p key={text}>{text}</p>)}
        {section.items && <ul>{section.items.map((item) => <li key={item}>{item}</li>)}</ul>}
        {section.table && <div className="legal-table"><table>
          <thead><tr>{section.table.head.map((cell) => <th key={cell}>{cell}</th>)}</tr></thead>
          <tbody>{section.table.rows.map(([key, content, purpose]) => <tr key={key}><td><code>{key}</code></td><td>{content}</td><td>{purpose}</td></tr>)}</tbody>
        </table></div>}
      </section>)}
      <footer className="legal-footer"><LogoMark size={28} /><span>{doc.contact} <a href={ISSUES_URL} target="_blank" rel="noreferrer">{doc.contactLink}</a>.</span></footer>
    </main>
  </div>;
}
