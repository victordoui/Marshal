import {
  Archive,
  Bell,
  BookOpen,
  Cloud,
  FileText,
  Folder,
  History,
  Keyboard,
  LayoutDashboard,
  Lightbulb,
  Palette,
  Settings,
  Star,
  Tags,
  Trash2,
  User,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type Project = {
  id: string;
  name: string;
  description: string;
  category: string;
  status: "Ativo" | "Pausado" | "Finalizado" | "Arquivado";
  color: string;
  icon: string;
  isFavorite: boolean;
  prompts: number;
  updatedAt: string;
  tags: string[];
};

export type DocumentItem = {
  id: string;
  projectId: string;
  title: string;
  type: string;
  status: string;
  priority: string;
  isFavorite: boolean;
  updatedAt: string;
  summary: string;
  tags: string[];
  content: string;
};

export type NavItem = {
  label: string;
  icon: LucideIcon;
  group?: string;
};

export const navItems: NavItem[] = [
  { label: "Painel", icon: LayoutDashboard },
  { label: "Projetos", icon: Folder },
  { label: "Solicitações", icon: FileText },
  { label: "Ideias", icon: Lightbulb },
  { label: "Base de Conhecimento", icon: BookOpen },
  { label: "Modelos", icon: Archive },
  { label: "Favoritos", icon: Star },
  { label: "Marcadores", icon: Tags },
  { label: "Lixeira", icon: Trash2 },
  { label: "Pastas", icon: Folder, group: "Organização" },
  { label: "Tags", icon: Tags, group: "Organização" },
  { label: "Arquivos", icon: FileText, group: "Organização" },
  { label: "Histórico", icon: History, group: "Organização" },
  { label: "Aparência", icon: Palette, group: "Configurações" },
  { label: "Atalhos", icon: Keyboard, group: "Configurações" },
  { label: "Backup e Sync", icon: Cloud, group: "Configurações" },
  { label: "Perfil", icon: User, group: "Configurações" },
];

export const projects: Project[] = [
  {
    id: "convites",
    name: "Sistema Convites",
    description: "Plataforma para geração de convites online",
    category: "Sistema",
    status: "Ativo",
    color: "#FFC700",
    icon: "Folder",
    isFavorite: true,
    prompts: 7,
    updatedAt: "Hoje, 16:45",
    tags: ["convites", "frontend", "sistema"],
  },
  {
    id: "app-cliente",
    name: "App Cliente",
    description: "Aplicativo do cliente",
    category: "Aplicativo",
    status: "Pausado",
    color: "#22C55E",
    icon: "Smartphone",
    isFavorite: false,
    prompts: 4,
    updatedAt: "Ontem, 18:10",
    tags: ["cliente", "ux"],
  },
  {
    id: "painel-admin",
    name: "Painel Admin",
    description: "Painel administrativo",
    category: "Sistema",
    status: "Ativo",
    color: "#FFD84D",
    icon: "Layout",
    isFavorite: true,
    prompts: 6,
    updatedAt: "02/06/2026",
    tags: ["admin", "dashboard"],
  },
  {
    id: "site-institucional",
    name: "Site Institucional",
    description: "Site da empresa",
    category: "Site",
    status: "Finalizado",
    color: "#60A5FA",
    icon: "Globe",
    isFavorite: false,
    prompts: 3,
    updatedAt: "30/05/2026",
    tags: ["site", "marketing"],
  },
  {
    id: "unig-facilities",
    name: "UNIG Facilities",
    description: "Sistema de facilities e operações",
    category: "Trabalho",
    status: "Ativo",
    color: "#F59E0B",
    icon: "Building",
    isFavorite: false,
    prompts: 9,
    updatedAt: "29/05/2026",
    tags: ["facilities", "operações"],
  },
];

const sampleContent = `# Melhorias na Geração de Convites

## 1. Tela de Convites

- Adicionar filtro por data de criação
- Melhorar layout da tabela
- Adicionar exportação para PDF
- Implementar paginação melhorada

## 2. Foto de Perfil

- Permitir crop da imagem
- Adicionar validação de tamanho
- Suporte para mais formatos

## 3. Informações de Perfil

- Adicionar mais campos opcionais
- Melhorar validações
- Adicionar máscara para telefone

## 4. Geral

- Melhorar responsividade
- Otimizar carregamento
- Adicionar tooltips`;

export const documents: DocumentItem[] = [
  {
    id: "melhorias-convites",
    projectId: "convites",
    title: "Melhorias - Convites",
    type: "Solicitação",
    status: "Pronto para enviar",
    priority: "Alta",
    isFavorite: true,
    updatedAt: "Hoje, 16:45",
    summary: "Ajustes visuais, exportação, filtros e melhorias gerais.",
    tags: ["melhoria", "convites", "frontend", "prioridade-alta"],
    content: sampleContent,
  },
  {
    id: "ajustes-perfil",
    projectId: "convites",
    title: "Ajustes no Perfil",
    type: "Melhorias",
    status: "Rascunho",
    priority: "Média",
    isFavorite: false,
    updatedAt: "Hoje, 14:20",
    summary: "Validação, campos opcionais e foto de perfil.",
    tags: ["ux", "perfil"],
    content: "## Ajustes no Perfil\n\n- Revisar campos obrigatórios\n- Melhorar upload de avatar\n- Adicionar máscara para telefone",
  },
  {
    id: "pagina-acesso",
    projectId: "convites",
    title: "Página de Acesso",
    type: "Prompt",
    status: "Enviado",
    priority: "Baixa",
    isFavorite: false,
    updatedAt: "Ontem, 10:05",
    summary: "Prompt para redesenhar login e recuperação de senha.",
    tags: ["login", "ui"],
    content: "Criar tela de acesso moderna com login, recuperação de senha e identidade visual do produto.",
  },
  {
    id: "integracao-pagamento",
    projectId: "convites",
    title: "Integração Pagamento",
    type: "Planejamento",
    status: "Revisar depois",
    priority: "Alta",
    isFavorite: true,
    updatedAt: "31/05/2026",
    summary: "Escopo de integração com checkout e webhooks.",
    tags: ["pagamento", "backend"],
    content: "Mapear eventos de pagamento, webhooks, estados de assinatura e mensagens de erro.",
  },
  {
    id: "relatorios",
    projectId: "convites",
    title: "Relatórios",
    type: "Ideia",
    status: "Rascunho",
    priority: "Média",
    isFavorite: false,
    updatedAt: "30/05/2026",
    summary: "Relatórios de uso e exportação por período.",
    tags: ["relatórios", "dados"],
    content: "Ideia: painel com métricas de convites criados, enviados e visualizados por período.",
  },
  {
    id: "correcoes-gerais",
    projectId: "convites",
    title: "Correções Gerais",
    type: "Bug",
    status: "Em desenvolvimento",
    priority: "Urgente",
    isFavorite: false,
    updatedAt: "29/05/2026",
    summary: "Lista de bugs pequenos acumulados para correção.",
    tags: ["bug", "prioridade-alta"],
    content: "Corrigir inconsistências de responsividade e mensagens duplicadas nos formulários.",
  },
  {
    id: "novas-funcionalidades",
    projectId: "convites",
    title: "Novas Funcionalidades",
    type: "Checklist",
    status: "Rascunho",
    priority: "Média",
    isFavorite: false,
    updatedAt: "28/05/2026",
    summary: "Backlog de recursos futuros para priorização.",
    tags: ["backlog", "produto"],
    content: "- [ ] Dashboard de métricas\n- [ ] Biblioteca de templates\n- [ ] Exportação em PDF",
  },
];

export const templates = [
  "Prompt para Lovable",
  "Prompt para Codex",
  "Correção de bug",
  "Criação de tela",
  "Análise de sistema",
  "Documentação",
  "UI/UX",
  "Banco Supabase",
];

export const notifications = [
  { icon: Bell, label: "Autosave ativo" },
  { icon: Cloud, label: "Backup local pronto" },
  { icon: History, label: "3 versões salvas" },
];
