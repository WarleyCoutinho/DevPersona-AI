import { BrainCircuit, Code2, GitBranch, ShieldCheck, Sparkles } from "lucide-react";

const capabilities = [
  { icon: Code2, title: "Seu estilo de código", description: "Perfis técnicos, convenções e projetos de referência." },
  { icon: BrainCircuit, title: "Memória verificável", description: "Experiências, soluções e erros registrados com evidências." },
  { icon: ShieldCheck, title: "Execução controlada", description: "Plano, aprovação humana e validações antes de alterar arquivos." },
  { icon: GitBranch, title: "Fluxo de engenharia", description: "Projetos, testes, revisões e integração com Git." },
];

const HomePage = () => (
  <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-6 py-16">
    <header className="flex items-center gap-3">
      <div className="rounded-xl border border-zinc-700 bg-zinc-900 p-3"><Sparkles className="h-6 w-6" /></div>
      <div><p className="text-lg font-semibold tracking-wide">DevPersona AI</p><p className="text-xs text-zinc-500">YOUR IDENTITY. YOUR CODING STYLE.</p></div>
      <span className="ml-auto rounded-full border border-emerald-900 px-3 py-1 text-xs text-emerald-400">Local-first · Fundação</span>
    </header>
    <section className="max-w-3xl py-24">
      <p className="mb-5 text-sm font-medium uppercase tracking-[0.25em] text-violet-300">Engenharia de software com identidade</p>
      <h1 className="text-5xl font-semibold leading-tight tracking-tight sm:text-6xl">Uma IA que aprende <span className="text-violet-300">como você programa.</span></h1>
      <p className="mt-7 max-w-2xl text-lg leading-8 text-zinc-400">Conhece suas tecnologias, entende seus projetos de referência e evolui com experiências validadas — mantendo você no controle de cada alteração.</p>
      <div className="mt-9 flex flex-wrap gap-3 text-sm text-zinc-300"><span className="rounded-lg bg-zinc-900 px-4 py-2">TypeScript Strict</span><span className="rounded-lg bg-zinc-900 px-4 py-2">Ollama local</span><span className="rounded-lg bg-zinc-900 px-4 py-2">Claude opcional</span><span className="rounded-lg bg-zinc-900 px-4 py-2">PostgreSQL</span></div>
    </section>
    <section className="grid gap-4 sm:grid-cols-2">
      {capabilities.map(({ icon: Icon, title, description }) => <article key={title} className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6"><Icon className="mb-5 h-6 w-6 text-violet-300" /><h2 className="text-lg font-medium">{title}</h2><p className="mt-2 text-sm leading-6 text-zinc-400">{description}</p></article>)}
    </section>
    <footer className="mt-auto pt-20 text-xs text-zinc-600">DevPersona AI · Open Source · Apache-2.0 · Em desenvolvimento</footer>
  </main>
);

export default HomePage;
