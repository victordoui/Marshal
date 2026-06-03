import { useEffect, useMemo, useRef, useState } from "react";
import type { ComponentType, ReactNode, RefObject } from "react";
import {
  AlignLeft,
  Archive,
  Bell,
  Bold,
  BookOpen,
  CheckSquare,
  ChevronDown,
  Clipboard,
  Cloud,
  Code,
  Copy,
  Download,
  FileText,
  Folder,
  HelpCircle,
  History,
  Italic,
  Keyboard,
  LayoutDashboard,
  Lightbulb,
  Link,
  List,
  ListOrdered,
  Maximize2,
  Menu,
  Moon,
  MoreHorizontal,
  Palette,
  Plus,
  Quote,
  Redo2,
  Save,
  Search,
  Settings,
  Star,
  Sun,
  Tags,
  Trash2,
  Type,
  Underline,
  Undo2,
  User,
  X,
} from "lucide-react";
import { documents, navItems, notifications, projects, templates, type DocumentItem, type Project } from "./data";

type Theme = "dark" | "light";
type ModalType = "project" | "document" | "request" | "delete" | "export" | null;

const groupedNav = navItems.reduce<Record<string, typeof navItems>>((acc, item) => {
  const group = item.group ?? "Principal";
  acc[group] = [...(acc[group] ?? []), item];
  return acc;
}, {});

const typeClass: Record<string, string> = {
  Prompt: "yellow",
  Bug: "red",
  Ideia: "blue",
  Melhorias: "green",
  Documentação: "neutral",
  Solicitação: "amber",
  Planejamento: "blue",
  Checklist: "green",
};

export function App() {
  const storedTheme = localStorage.getItem("marshal-theme") as Theme | null;
  const [theme, setTheme] = useState<Theme>(storedTheme ?? "dark");
  const [activePage, setActivePage] = useState("Projetos");
  const [selectedProjectId, setSelectedProjectId] = useState(projects[0].id);
  const [selectedDocumentId, setSelectedDocumentId] = useState(documents[0].id);
  const [query, setQuery] = useState("");
  const [projectQuery, setProjectQuery] = useState("");
  const [docQuery, setDocQuery] = useState("");
  const [content, setContent] = useState(documents[0].content);
  const [modal, setModal] = useState<ModalType>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [toast, setToast] = useState("Prompt salvo automaticamente");
  const globalSearchRef = useRef<HTMLInputElement>(null);

  const selectedProject = projects.find((project) => project.id === selectedProjectId) ?? projects[0];
  const projectDocuments = documents.filter((doc) => doc.projectId === selectedProjectId);
  const selectedDocument = documents.find((doc) => doc.id === selectedDocumentId) ?? projectDocuments[0] ?? documents[0];

  const filteredProjects = useMemo(
    () => projects.filter((project) => normalize(project.name + project.description + project.tags.join(" ")).includes(normalize(projectQuery))),
    [projectQuery],
  );

  const filteredDocs = useMemo(
    () => projectDocuments.filter((doc) => normalize(doc.title + doc.summary + doc.tags.join(" ")).includes(normalize(docQuery))),
    [docQuery, projectDocuments],
  );

  const stats = useMemo(() => {
    const words = content.trim() ? content.trim().split(/\s+/).length : 0;
    return { words, chars: content.length };
  }, [content]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("marshal-theme", theme);
  }, [theme]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        globalSearchRef.current?.focus();
      }
      if (event.ctrlKey && event.key.toLowerCase() === "s") {
        event.preventDefault();
        showToast("Prompt salvo com sucesso");
      }
      if (event.ctrlKey && event.key === "/") {
        event.preventDefault();
        setIsFocusMode((value) => !value);
      }
      if (event.key === "Escape") {
        setModal(null);
        setIsFocusMode(false);
      }
      if (event.ctrlKey && event.key.toLowerCase() === "n") {
        event.preventDefault();
        setModal(event.shiftKey ? "project" : "document");
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2800);
  }

  function selectProject(project: Project) {
    setSelectedProjectId(project.id);
    const nextDoc = documents.find((doc) => doc.projectId === project.id);
    if (nextDoc) {
      setSelectedDocumentId(nextDoc.id);
      setContent(nextDoc.content);
    }
  }

  function selectDocument(document: DocumentItem) {
    setSelectedDocumentId(document.id);
    setContent(document.content);
  }

  async function copyPrompt() {
    await navigator.clipboard.writeText(content);
    showToast("Prompt copiado com sucesso.");
  }

  return (
    <div className={`app-shell ${isSidebarCollapsed ? "sidebar-collapsed" : ""} ${isFocusMode ? "focus-mode" : ""}`}>
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        collapsed={isSidebarCollapsed}
        onToggle={() => setIsSidebarCollapsed((value) => !value)}
        theme={theme}
        setTheme={setTheme}
      />
      <main className="main-shell">
        <Topbar
          query={query}
          setQuery={setQuery}
          theme={theme}
          setTheme={setTheme}
          onOpenSettings={() => setActivePage("Aparência")}
          onOpenModal={setModal}
          inputRef={globalSearchRef}
        />
        {activePage === "Projetos" ? (
          <section className="workspace-grid">
            <ProjectList
              projects={filteredProjects}
              selectedProjectId={selectedProjectId}
              query={projectQuery}
              setQuery={setProjectQuery}
              onSelect={selectProject}
              onCreate={() => setModal("project")}
            />
            <DocumentList
              documents={filteredDocs}
              selectedDocumentId={selectedDocumentId}
              query={docQuery}
              setQuery={setDocQuery}
              onSelect={selectDocument}
              onCreate={() => setModal("document")}
            />
            <EditorPanel
              project={selectedProject}
              document={selectedDocument}
              content={content}
              setContent={setContent}
              onCopy={copyPrompt}
              onSave={() => showToast("Prompt salvo com sucesso")}
              onFocus={() => setIsFocusMode(true)}
            />
            <RightInfoPanel project={selectedProject} document={selectedDocument} />
          </section>
        ) : (
          <PageSurface page={activePage} setActivePage={setActivePage} openModal={setModal} />
        )}
        <StatusBar stats={stats} onCopy={copyPrompt} onSave={() => showToast("Prompt salvo com sucesso")} />
      </main>
      {modal && <MarshalModal type={modal} onClose={() => setModal(null)} onToast={showToast} />}
      {toast && <Toast message={toast} />}
    </div>
  );
}

function Sidebar({ activePage, setActivePage, collapsed, onToggle, theme, setTheme }: {
  activePage: string;
  setActivePage: (page: string) => void;
  collapsed: boolean;
  onToggle: () => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
}) {
  return (
    <aside className="sidebar">
      <div className="brand-row">
        <div className="brand-mark">M</div>
        {!collapsed && (
          <div>
            <div className="brand-name">MARSHAL</div>
            <div className="brand-slogan">Organize • Crie • Evolua</div>
          </div>
        )}
        <button className="icon-button ghost push-right" onClick={onToggle} aria-label="Recolher sidebar">
          <Menu size={18} />
        </button>
      </div>
      <nav className="sidebar-nav">
        {Object.entries(groupedNav).map(([group, items]) => (
          <div className="nav-group" key={group}>
            {!collapsed && group !== "Principal" && <span className="nav-heading">{group}</span>}
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  className={`nav-item ${activePage === item.label ? "active" : ""}`}
                  key={item.label}
                  onClick={() => setActivePage(item.label)}
                  title={item.label}
                >
                  <Icon size={18} />
                  {!collapsed && <span>{item.label}</span>}
                </button>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="sidebar-footer">
        {!collapsed && (
          <>
            <div className="storage-card">
              <div className="row between">
                <span>Armazenamento</span>
                <strong>42%</strong>
              </div>
              <div className="progress-track"><div className="progress-fill" /></div>
              <small>1.7 GB de 4 GB usado</small>
            </div>
            <button className="theme-pill" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
              {theme === "dark" ? <Moon size={16} /> : <Sun size={16} />}
              {theme === "dark" ? "Modo escuro" : "Modo claro"}
            </button>
          </>
        )}
      </div>
    </aside>
  );
}

function Topbar({ query, setQuery, theme, setTheme, onOpenSettings, onOpenModal, inputRef }: {
  query: string;
  setQuery: (query: string) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  onOpenSettings: () => void;
  onOpenModal: (type: ModalType) => void;
  inputRef: RefObject<HTMLInputElement | null>;
}) {
  return (
    <header className="topbar">
      <div className="search-box global-search">
        <Search size={18} />
        <input ref={inputRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar no Marshal..." />
        <kbd>Ctrl K</kbd>
      </div>
      <button className="primary-button" onClick={() => onOpenModal("document")}><Plus size={16} /> Novo Prompt</button>
      <button className="icon-button" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label="Alternar tema">
        {theme === "dark" ? <Moon size={18} /> : <Sun size={18} />}
      </button>
      <button className="icon-button" aria-label="Notificações"><Bell size={18} /></button>
      <button className="icon-button" aria-label="Ajuda"><HelpCircle size={18} /></button>
      <button className="icon-button" onClick={onOpenSettings} aria-label="Configurações"><Settings size={18} /></button>
      <button className="user-chip">
        <span className="avatar">D</span>
        <span>Dev</span>
        <ChevronDown size={16} />
      </button>
    </header>
  );
}

function ProjectList({ projects, selectedProjectId, query, setQuery, onSelect, onCreate }: {
  projects: Project[];
  selectedProjectId: string;
  query: string;
  setQuery: (query: string) => void;
  onSelect: (project: Project) => void;
  onCreate: () => void;
}) {
  return (
    <section className="column-panel project-column">
      <PanelHeader title="Projetos" action="+ Novo Projeto" onAction={onCreate} />
      <SearchInput value={query} onChange={setQuery} placeholder="Buscar projetos..." />
      <div className="stack-list">
        {projects.map((project) => (
          <button key={project.id} className={`project-card ${selectedProjectId === project.id ? "selected" : ""}`} onClick={() => onSelect(project)}>
            <div className="project-icon"><Folder size={19} /></div>
            <div className="card-content">
              <div className="row between">
                <strong>{project.name}</strong>
                {project.isFavorite && <Star className="star active" size={16} fill="currentColor" />}
              </div>
              <p>{project.description}</p>
              <div className="meta-row">
                <span>{project.updatedAt}</span>
                <span>{project.prompts} prompts</span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

function DocumentList({ documents, selectedDocumentId, query, setQuery, onSelect, onCreate }: {
  documents: DocumentItem[];
  selectedDocumentId: string;
  query: string;
  setQuery: (query: string) => void;
  onSelect: (document: DocumentItem) => void;
  onCreate: () => void;
}) {
  return (
    <section className="column-panel document-column">
      <PanelHeader title="Prompts" action="+ Novo Prompt" onAction={onCreate} />
      <SearchInput value={query} onChange={setQuery} placeholder="Buscar prompts..." />
      <div className="stack-list">
        {documents.map((document) => (
          <button key={document.id} className={`document-card ${selectedDocumentId === document.id ? "selected" : ""}`} onClick={() => onSelect(document)}>
            <div className="row between">
              <strong>{document.title}</strong>
              <Star className={`star ${document.isFavorite ? "active" : ""}`} size={15} fill={document.isFavorite ? "currentColor" : "none"} />
            </div>
            <div className="row wrap">
              <TypeBadge type={document.type} />
              <PriorityBadge priority={document.priority} />
            </div>
            <p>{document.summary}</p>
            <div className="chip-row">{document.tags.slice(0, 3).map((tag) => <TagBadge key={tag} tag={tag} />)}</div>
          </button>
        ))}
      </div>
    </section>
  );
}

function EditorPanel({ project, document, content, setContent, onCopy, onSave, onFocus }: {
  project: Project;
  document: DocumentItem;
  content: string;
  setContent: (content: string) => void;
  onCopy: () => void;
  onSave: () => void;
  onFocus: () => void;
}) {
  const tabs = ["Visão Geral", "Solicitações", "Documentos", "Ideias", "Arquivos", "Configurações"];
  return (
    <section className="editor-panel">
      <div className="editor-top">
        <div>
          <div className="project-context"><Folder size={15} /> {project.name}</div>
          <div className="editor-tabs">{tabs.map((tab, index) => <button className={index === 0 ? "active" : ""} key={tab}>{tab}</button>)}</div>
        </div>
        <div className="row">
          <button className="icon-button" onClick={onFocus} aria-label="Modo foco"><Maximize2 size={17} /></button>
          <button className="icon-button" aria-label="Favoritar"><Star size={17} fill={document.isFavorite ? "currentColor" : "none"} /></button>
        </div>
      </div>
      <div className="document-header">
        <div>
          <h1>{document.title}</h1>
          <div className="row wrap">
            <TypeBadge type={document.type} />
            <span className="soft-text">Criado por Dev</span>
            <span className="soft-text">Atualizado {document.updatedAt}</span>
            <span className="status-dot">{document.status}</span>
          </div>
        </div>
        <div className="row">
          <button className="secondary-button" onClick={onCopy}><Copy size={16} /> Copiar</button>
          <button className="primary-button" onClick={onSave}><Save size={16} /> Salvar</button>
        </div>
      </div>
      <EditorToolbar />
      <textarea className="editor-textarea" value={content} onChange={(event) => setContent(event.target.value)} spellCheck={false} />
    </section>
  );
}

function EditorToolbar() {
  const tools = [
    [Type, "Tipo"], [Bold, "Negrito"], [Italic, "Itálico"], [Underline, "Sublinhado"], [List, "Lista"],
    [ListOrdered, "Lista numerada"], [CheckSquare, "Checklist"], [Link, "Link"], [Code, "Código"],
    [Quote, "Citação"], [AlignLeft, "Alinhar"], [Undo2, "Desfazer"], [Redo2, "Refazer"],
    [Copy, "Copiar"], [Save, "Salvar"], [MoreHorizontal, "Mais opções"],
  ] as const;
  return (
    <div className="editor-toolbar">
      <select aria-label="Tipo de texto">
        <option>Texto</option>
        <option>H1</option>
        <option>H2</option>
        <option>H3</option>
        <option>Código</option>
      </select>
      <select aria-label="Tamanho da fonte">
        <option>15px</option>
        <option>17px</option>
        <option>20px</option>
        <option>24px</option>
      </select>
      {tools.map(([Icon, label]) => (
        <button className="tool-button" title={label} aria-label={label} key={label}><Icon size={16} /></button>
      ))}
    </div>
  );
}

function RightInfoPanel({ project, document }: { project: Project; document: DocumentItem }) {
  return (
    <aside className="right-panel">
      <InfoCard title="Informações">
        <InfoLine label="Criado em" value="28/05/2026" />
        <InfoLine label="Atualizado em" value={document.updatedAt} />
        <InfoLine label="Criado por" value="Dev" />
        <InfoLine label="Status" value={document.status} />
        <InfoLine label="Tipo" value={document.type} />
        <InfoLine label="Projeto" value={project.name} />
      </InfoCard>
      <InfoCard title="Marcadores">
        <div className="chip-row">{document.tags.map((tag) => <TagBadge tag={tag} key={tag} />)}</div>
      </InfoCard>
      <InfoCard title="Pastas">
        <div className="folder-line"><Folder size={16} /> Projetos / {project.name}</div>
      </InfoCard>
      <InfoCard title="Sincronização">
        {notifications.map((item) => {
          const Icon = item.icon;
          return <div className="folder-line" key={item.label}><Icon size={16} /> {item.label}</div>;
        })}
      </InfoCard>
      <InfoCard title="Atalhos">
        {["Ctrl + N: Novo Prompt", "Ctrl + S: Salvar", "Ctrl + F: Buscar", "Ctrl + D: Duplicar", "Ctrl + /: Modo Foco", "Esc: Fechar painel"].map((shortcut) => (
          <div className="shortcut-line" key={shortcut}>{shortcut}</div>
        ))}
      </InfoCard>
    </aside>
  );
}

function StatusBar({ stats, onCopy, onSave }: { stats: { words: number; chars: number }; onCopy: () => void; onSave: () => void }) {
  return (
    <footer className="status-bar">
      <span><span className="save-dot" /> Palavras: {stats.words} | Caracteres: {stats.chars} | Salvo automaticamente às 16:45</span>
      <div className="row">
        <button className="secondary-button compact" onClick={onCopy}><Copy size={15} /> Copiar</button>
        <button className="primary-button compact" onClick={onSave}><Save size={15} /> Salvar</button>
      </div>
    </footer>
  );
}

function PageSurface({ page, setActivePage, openModal }: { page: string; setActivePage: (page: string) => void; openModal: (type: ModalType) => void }) {
  const isDashboard = page === "Painel";
  const cards = [
    ["Total de projetos", "5", Folder],
    ["Total de prompts", "31", FileText],
    ["Favoritados", "9", Star],
    ["Última atualização", "16:45", History],
    ["Itens pendentes", "12", CheckSquare],
    ["Espaço utilizado", "1.7 GB", Cloud],
  ] as const;
  return (
    <section className="page-surface">
      <div className="page-hero">
        <div>
          <span className="eyebrow">MARSHAL</span>
          <h1>{page}</h1>
          <p>Sua central de organização de ideias, prompts, solicitações e projetos.</p>
        </div>
        <button className="primary-button" onClick={() => openModal("document")}><Plus size={16} /> Novo item</button>
      </div>
      {isDashboard && <div className="metric-grid">{cards.map(([label, value, Icon]) => <MetricCard key={label} label={label} value={value} icon={Icon} />)}</div>}
      {page === "Solicitações" && <RequestsView />}
      {page === "Ideias" && <IdeasView />}
      {page === "Modelos" && <TemplateLibrary openModal={openModal} />}
      {page === "Aparência" && <SettingsAppearance />}
      {page === "Identidade do Sistema" && <Brandbook />}
      {!["Painel", "Solicitações", "Ideias", "Modelos", "Aparência", "Identidade do Sistema"].includes(page) && (
        <GenericPage page={page} setActivePage={setActivePage} />
      )}
    </section>
  );
}

function RequestsView() {
  return (
    <div className="data-card">
      <div className="table-toolbar">
        <SearchInput value="" onChange={() => undefined} placeholder="Filtrar por projeto, status, prioridade, tipo, tag ou data..." />
        <button className="secondary-button"><Download size={16} /> Exportar</button>
      </div>
      <div className="request-grid">
        {documents.slice(0, 6).map((doc) => (
          <div className="request-row" key={doc.id}>
            <strong>{doc.title}</strong>
            <TypeBadge type={doc.type} />
            <PriorityBadge priority={doc.priority} />
            <span>{doc.status}</span>
            <span>{doc.updatedAt}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function IdeasView() {
  return (
    <div className="card-grid">
      {["Dashboard de métricas", "Templates por ferramenta", "Modo revisão", "Integração Supabase"].map((idea) => (
        <article className="feature-card" key={idea}>
          <Lightbulb size={21} />
          <h3>{idea}</h3>
          <p>Ideia em avaliação com potencial alto para virar prompt estruturado.</p>
          <button className="secondary-button">Transformar em Prompt</button>
        </article>
      ))}
    </div>
  );
}

function TemplateLibrary({ openModal }: { openModal: (type: ModalType) => void }) {
  return (
    <div className="card-grid">
      {templates.map((template) => (
        <article className="feature-card" key={template}>
          <Clipboard size={21} />
          <h3>{template}</h3>
          <p>Modelo reutilizável para acelerar criação e padronizar solicitações.</p>
          <button className="primary-button" onClick={() => openModal("document")}>Usar modelo</button>
        </article>
      ))}
    </div>
  );
}

function SettingsAppearance() {
  return (
    <div className="settings-grid">
      {["Tema: Escuro / Claro / Sistema", "Fonte do editor: Nunito Sans", "Tamanho do editor: 15px", "Espaçamento entre linhas: 1.65", "Densidade: confortável", "Painel direito: visível", "Contagem de palavras: ativa", "Cor de destaque: #FFC700"].map((setting) => (
        <label className="setting-row" key={setting}>
          <span>{setting}</span>
          <input type="checkbox" defaultChecked />
        </label>
      ))}
    </div>
  );
}

function Brandbook() {
  return (
    <div className="brandbook">
      <div className="brand-sample">
        <div className="brand-mark large">M</div>
        <div>
          <h2>MARSHAL</h2>
          <p>Organize • Crie • Evolua</p>
        </div>
      </div>
      <div className="swatch-row">
        {["#050505", "#111111", "#262626", "#FFC700", "#FFD84D", "#22C55E", "#EF4444"].map((color) => (
          <div className="swatch" key={color} style={{ background: color }}><span>{color}</span></div>
        ))}
      </div>
      <div className="data-card">
        <h3>Nunito Sans</h3>
        <p className="type-sample">Títulos fortes, menus claros, editor legível e interface profissional.</p>
      </div>
    </div>
  );
}

function GenericPage({ page, setActivePage }: { page: string; setActivePage: (page: string) => void }) {
  return (
    <div className="card-grid">
      <article className="feature-card">
        <Archive size={22} />
        <h3>{page}</h3>
        <p>Área preparada com estrutura visual, filtros, estados vazios e ações principais para evoluir a persistência real.</p>
        <button className="secondary-button" onClick={() => setActivePage("Projetos")}>Voltar aos Projetos</button>
      </article>
      <article className="feature-card">
        <BookOpen size={22} />
        <h3>Organização</h3>
        <p>Pastas, tags, favoritos, versões e lixeira seguem a mesma linguagem do dashboard principal.</p>
      </article>
      <article className="feature-card">
        <Settings size={22} />
        <h3>Configuração futura</h3>
        <p>Estrutura preparada para Supabase Auth, tabelas de documentos, versões, backups e templates.</p>
      </article>
    </div>
  );
}

function MarshalModal({ type, onClose, onToast }: { type: ModalType; onClose: () => void; onToast: (message: string) => void }) {
  const title = {
    project: "Novo Projeto",
    document: "Novo Prompt",
    request: "Nova Solicitação",
    delete: "Confirmar Exclusão",
    export: "Exportar",
  }[type ?? "document"];
  const fields = type === "project"
    ? ["Nome", "Descrição", "Categoria", "Cor", "Ícone", "Tags"]
    : type === "export"
      ? ["Formato: TXT / Markdown / JSON / PDF"]
      : ["Título", "Projeto", "Tipo", "Prioridade", "Tags", "Conteúdo inicial"];
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="row between">
          <h2>{title}</h2>
          <button className="icon-button" onClick={onClose} aria-label="Fechar"><X size={18} /></button>
        </div>
        <div className="form-grid">
          {fields.map((field) => (
            <label key={field}>
              <span>{field}</span>
              {field.includes("Conteúdo") || field.includes("Descrição") ? <textarea /> : <input />}
            </label>
          ))}
        </div>
        <div className="modal-actions">
          <button className="secondary-button" onClick={onClose}>Cancelar</button>
          <button className="primary-button" onClick={() => { onToast(`${title} criado com sucesso`); onClose(); }}>Salvar</button>
        </div>
      </div>
    </div>
  );
}

function PanelHeader({ title, action, onAction }: { title: string; action: string; onAction: () => void }) {
  return <div className="panel-header"><h2>{title}</h2><button onClick={onAction}>{action}</button></div>;
}

function SearchInput({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return <div className="search-box"><Search size={16} /><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} /></div>;
}

function InfoCard({ title, children }: { title: string; children: ReactNode }) {
  return <div className="info-card"><h3>{title}</h3>{children}</div>;
}

function InfoLine({ label, value }: { label: string; value: string }) {
  return <div className="info-line"><span>{label}</span><strong>{value}</strong></div>;
}

function TagBadge({ tag }: { tag: string }) {
  return <span className="tag-badge"><Tags size={12} /> {tag}</span>;
}

function TypeBadge({ type }: { type: string }) {
  return <span className={`type-badge ${typeClass[type] ?? "neutral"}`}>{type}</span>;
}

function PriorityBadge({ priority }: { priority: string }) {
  const level = priority === "Urgente" || priority === "Alta" ? "high" : priority === "Média" ? "medium" : "low";
  return <span className={`priority-badge ${level}`}>{priority}</span>;
}

function MetricCard({ label, value, icon: Icon }: { label: string; value: string; icon: ComponentType<{ size?: number }> }) {
  return <article className="metric-card"><Icon size={21} /><span>{label}</span><strong>{value}</strong></article>;
}

function Toast({ message }: { message: string }) {
  return <div className="toast"><span className="save-dot" /> {message}</div>;
}

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}
