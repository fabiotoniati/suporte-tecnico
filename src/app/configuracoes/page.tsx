'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useAuth, TipoUsuario } from '@/contexts/AuthContext';

interface Categoria {
  id: number;
  nome: string;
  icone: string;
  cor_bg: string;
  cor_texto: string;
}

interface StatusChamado {
  id: number;
  nome: string;
  cor: string;
}

interface UsuarioLista {
  id: number;
  nome: string;
  email: string;
  usuario: string;
  cargo: string;
  telefone: string;
  tipo: TipoUsuario;
}

const tipoLabels: Record<string, string> = {
  administrador: 'Administrador',
  tecnico: 'Técnico',
  cliente: 'Cliente',
};

const tipoCores: Record<string, string> = {
  administrador: 'bg-primary text-white',
  tecnico: 'bg-secondary text-white',
  cliente: 'bg-slate-500 text-white',
};

export default function Configuracoes() {
  const { user, refreshUser } = useAuth();
  const tipo = user?.tipo || 'cliente';

  // Tabs baseadas no tipo de usuário
  const allTabs = [
    { id: 'sistema', label: 'Sistema', icon: 'tune', roles: ['administrador'] },
    { id: 'ajuda', label: 'Informações de Ajuda', icon: 'help', roles: ['administrador'] },
    { id: 'perfil', label: 'Perfil de Usuário', icon: 'person', roles: ['administrador', 'tecnico', 'cliente'] },
    { id: 'categorias', label: 'Categorias', icon: 'category', roles: ['administrador'] },
    { id: 'status', label: 'Status de Chamados', icon: 'flag', roles: ['administrador'] },
    { id: 'usuarios', label: 'Usuários', icon: 'group', roles: ['administrador'] },
    { id: 'chamados', label: 'Chamados', icon: 'confirmation_number', roles: ['administrador'] },
    { id: 'seguranca', label: 'Segurança & Acesso', icon: 'security', roles: ['administrador', 'tecnico', 'cliente'] },
  ];

  const tabs = allTabs.filter(t => t.roles.includes(tipo));
  const searchParams = useSearchParams();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState(tabs[0]?.id || 'perfil');

  // Sincroniza tab com a URL apenas uma vez ou quando o parâmetro muda externamente
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && tabParam !== activeTab && tabs.some(t => t.id === tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const handleTabChange = (id: string) => {
    setActiveTab(id);
    const params = new URLSearchParams(searchParams.toString());
    params.set('tab', id);
    router.push(`?${params.toString()}`, { scroll: false });
  };

  /* ─── Categorias ─── */
  const [categories, setCategories] = useState<Categoria[]>([]);
  const [newCatName, setNewCatName] = useState('');
  const [catLoading, setCatLoading] = useState(false);

  /* ─── Status ─── */
  const [statuses, setStatuses] = useState<StatusChamado[]>([]);
  const [newStatusName, setNewStatusName] = useState('');
  const [newStatusColor, setNewStatusColor] = useState('#3b82f6');
  const [statusLoading, setStatusLoading] = useState(false);

  /* ─── Perfil ─── */
  const [perfil, setPerfil] = useState({ nome: '', email: '', cargo: '', telefone: '' });
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [perfilSaving, setPerfilSaving] = useState(false);
  const [perfilSaved, setPerfilSaved] = useState(false);

  /* ─── Sistema ─── */
  const [sistemaTitulo, setSistemaTitulo] = useState('');
  const [sistemaSubtitulo, setSistemaSubtitulo] = useState('');
  const [sistemaLogoUrl, setSistemaLogoUrl] = useState<string | null>(null);
  const [sistemaSaving, setSistemaSaving] = useState(false);
  const [sistemaSaved, setSistemaSaved] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  /* ─── Usuários ─── */
  const [usuarios, setUsuarios] = useState<UsuarioLista[]>([]);
  const [showNewUser, setShowNewUser] = useState(false);
  const [newUser, setNewUser] = useState({ nome: '', email: '', usuario: '', senha: '', cargo: '', telefone: '', tipo: 'cliente' as TipoUsuario });
  const [editingUser, setEditingUser] = useState<UsuarioLista | null>(null);
  const [editUserSenha, setEditUserSenha] = useState('');
  const [showEditUser, setShowEditUser] = useState(false);
  const [userSaving, setUserSaving] = useState(false);

  /* ─── Segurança ─── */
  const [senhaAtual, setSenhaAtual] = useState('');
  const [senhaNova, setSenhaNova] = useState('');
  const [senhaConfirm, setSenhaConfirm] = useState('');
  const [senhaErro, setSenhaErro] = useState('');
  const [senhaSaving, setSenhaSaving] = useState(false);
  const [senhaSaved, setSenhaSaved] = useState(false);

  /* ─── Chamados (Bulk Delete) ─── */
  const [bulkDelUser, setBulkDelUser] = useState('');
  const [bulkDelSenha, setBulkDelSenha] = useState('');
  const [bulkDelError, setBulkDelError] = useState('');
  const [bulkDelLoading, setBulkDelLoading] = useState(false);
  const [bulkDelSuccess, setBulkDelSuccess] = useState(false);

  /* ─── Informações de Ajuda ─── */
  const [ajudaTexto, setAjudaTexto] = useState('');
  const [ajudaEmail, setAjudaEmail] = useState('');
  const [ajudaSite, setAjudaSite] = useState('');
  const [ajudaTelefone, setAjudaTelefone] = useState('');
  const [ajudaSaving, setAjudaSaving] = useState(false);
  const [ajudaSaved, setAjudaSaved] = useState(false);

  const userId = user?.id || 0;

  /* ─── Load data ─── */
  useEffect(() => {
    async function load() {
      const userRes = await supabase.from('usuarios').select('id, nome, email, cargo, telefone, avatar_url').eq('id', userId).single();

      let catRes, statusRes, configRes, usersRes;
      if (tipo === 'administrador') {
        [catRes, statusRes, configRes, usersRes] = await Promise.all([
          supabase.from('categorias').select('*').order('id'),
          supabase.from('status_chamado').select('*').order('id'),
          supabase.from('configuracoes_sistema').select('*').eq('id', 1).single(),
          supabase.from('usuarios').select('id, nome, email, usuario, cargo, telefone, tipo').order('id'),
        ]);
      }

      // User data
      if (userRes.data) {
        const u = userRes.data;
        setPerfil({ nome: u.nome || '', email: u.email || '', cargo: u.cargo || '', telefone: u.telefone || '' });
        setAvatarUrl(u.avatar_url || null);
      }

      if (tipo === 'administrador') {
        if (catRes?.data) setCategories(catRes.data);
        if (statusRes?.data) setStatuses(statusRes.data);
        if (configRes?.data) {
          setSistemaTitulo(configRes.data.titulo || '');
          setSistemaSubtitulo(configRes.data.subtitulo || '');
          setSistemaLogoUrl(configRes.data.logo_url || null);
          setAjudaTexto(configRes.data.ajuda_texto || '');
          setAjudaEmail(configRes.data.ajuda_email || '');
          setAjudaSite(configRes.data.ajuda_site || '');
          setAjudaTelefone(configRes.data.ajuda_telefone || '');
        }
        if (usersRes?.data) setUsuarios(usersRes.data);
      }
    }
    if (userId) load();
  }, [userId, tipo]);

  /* ─── Handlers Categorias ─── */
  async function addCategory() {
    const trimmed = newCatName.trim();
    if (!trimmed) return;
    setCatLoading(true);
    const { data } = await supabase.from('categorias').insert({ nome: trimmed }).select().single();
    if (data) setCategories(prev => [...prev, data]);
    setNewCatName('');
    setCatLoading(false);
  }

  async function removeCategory(id: number) {
    await supabase.from('categorias').delete().eq('id', id);
    setCategories(prev => prev.filter(c => c.id !== id));
  }

  /* ─── Handlers Status ─── */
  async function addStatus() {
    const trimmed = newStatusName.trim();
    if (!trimmed) return;
    setStatusLoading(true);
    const { data } = await supabase.from('status_chamado').insert({ nome: trimmed, cor: newStatusColor }).select().single();
    if (data) setStatuses(prev => [...prev, data]);
    setNewStatusName('');
    setNewStatusColor('#3b82f6');
    setStatusLoading(false);
  }

  async function removeStatus(id: number) {
    await supabase.from('status_chamado').delete().eq('id', id);
    setStatuses(prev => prev.filter(s => s.id !== id));
  }

  /* ─── Upload Avatar ─── */
  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    const ext = file.name.split('.').pop();
    const fileName = `user-${userId}-${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage.from('avatars').upload(fileName, file, { upsert: true });
    if (!uploadError) {
      const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(fileName);
      const publicUrl = urlData.publicUrl;
      await supabase.from('usuarios').update({ avatar_url: publicUrl }).eq('id', userId);
      setAvatarUrl(publicUrl);
      refreshUser();
    }
    setUploadingAvatar(false);
  }

  /* ─── Salvar Perfil ─── */
  async function savePerfil() {
    setPerfilSaving(true);
    await supabase.from('usuarios').update({
      nome: perfil.nome,
      cargo: perfil.cargo,
      telefone: perfil.telefone,
    }).eq('id', userId);
    setPerfilSaving(false);
    setPerfilSaved(true);
    refreshUser();
    setTimeout(() => setPerfilSaved(false), 2000);
  }

  async function saveAjuda() {
    if (ajudaTexto.length > 20) {
      alert('O texto de ajuda deve ter no máximo 20 caracteres.');
      return;
    }
    setAjudaSaving(true);
    const { error } = await supabase.from('configuracoes_sistema')
      .update({ 
        ajuda_texto: ajudaTexto, 
        ajuda_email: ajudaEmail, 
        ajuda_site: ajudaSite, 
        ajuda_telefone: ajudaTelefone 
      })
      .eq('id', 1);
    if (!error) {
      setAjudaSaved(true);
      setTimeout(() => setAjudaSaved(false), 3000);
      window.dispatchEvent(new Event('ajuda-updated'));
    }
    setAjudaSaving(false);
  }

  /* ─── Criar Usuário ─── */
  async function createUser() {
    if (!newUser.nome.trim() || !newUser.usuario.trim() || !newUser.senha.trim()) return;
    setUserSaving(true);
    const { data } = await supabase.from('usuarios').insert({
      nome: newUser.nome.trim(),
      email: newUser.email.trim(),
      usuario: newUser.usuario.trim(),
      senha: newUser.senha,
      cargo: newUser.cargo.trim(),
      telefone: newUser.telefone.trim(),
      tipo: newUser.tipo,
    }).select('id, nome, email, usuario, cargo, telefone, tipo').single();
    if (data) setUsuarios(prev => [...prev, data]);
    setNewUser({ nome: '', email: '', usuario: '', senha: '', cargo: '', telefone: '', tipo: 'cliente' });
    setShowNewUser(false);
    setUserSaving(false);
  }

  /* ─── Atualizar Usuário ─── */
  async function updateUser() {
    if (!editingUser) return;
    setUserSaving(true);
    
    const updateData: any = {
      nome: editingUser.nome.trim(),
      email: editingUser.email.trim(),
      usuario: editingUser.usuario.trim(),
      cargo: editingUser.cargo.trim(),
      telefone: editingUser.telefone.trim(),
      tipo: editingUser.tipo,
    };

    if (editUserSenha.trim()) {
      updateData.senha = editUserSenha.trim();
    }

    const { error } = await supabase.from('usuarios').update(updateData).eq('id', editingUser.id);
    
    if (!error) {
      setUsuarios(prev => prev.map(u => u.id === editingUser.id ? editingUser : u));
      setShowEditUser(false);
      setEditingUser(null);
      setEditUserSenha('');
      if (editingUser.id === userId) {
        refreshUser();
      }
    }
    setUserSaving(false);
  }

  /* ─── Remover Usuário ─── */
  async function removeUser(id: number) {
    if (id === userId) return; // Não pode remover a si mesmo
    await supabase.from('usuarios').delete().eq('id', id);
    setUsuarios(prev => prev.filter(u => u.id !== id));
  }

  /* ─── Trocar Senha ─── */
  async function changeSenha() {
    setSenhaErro('');
    if (senhaNova !== senhaConfirm) {
      setSenhaErro('As senhas não coincidem.');
      return;
    }
    if (senhaNova.length < 4) {
      setSenhaErro('A nova senha deve ter pelo menos 4 caracteres.');
      return;
    }
    setSenhaSaving(true);
    // Verificar senha atual
    const { data } = await supabase.from('usuarios').select('senha').eq('id', userId).single();
    if (data?.senha !== senhaAtual) {
      setSenhaErro('Senha atual incorreta.');
      setSenhaSaving(false);
      return;
    }
    await supabase.from('usuarios').update({ senha: senhaNova }).eq('id', userId);
    setSenhaSaving(false);
    setSenhaSaved(true);
    setSenhaAtual('');
    setSenhaNova('');
    setSenhaConfirm('');
    setTimeout(() => setSenhaSaved(false), 3000);
  }

  /* ─── Deletar Todos os Chamados ─── */
  async function deleteAllChamados() {
    setBulkDelError('');
    setBulkDelSuccess(false);

    if (!bulkDelUser.trim() || !bulkDelSenha.trim()) {
      setBulkDelError('Por favor, informe suas credenciais de administrador.');
      return;
    }

    setBulkDelLoading(true);

    // Verificar credenciais do admin logado
    const { data: verifData } = await supabase
      .from('usuarios')
      .select('usuario, senha')
      .eq('id', userId)
      .single();

    if (verifData?.usuario !== bulkDelUser || verifData?.senha !== bulkDelSenha) {
      setBulkDelError('Credenciais incorretas. Ação não autorizada.');
      setBulkDelLoading(false);
      return;
    }

    const { error } = await supabase.from('chamados').delete().neq('id', 0); // Deleta tudo (id != 0)

    if (error) {
      setBulkDelError('Erro ao excluir chamados. Tente novamente.');
    } else {
      setBulkDelSuccess(true);
      setBulkDelUser('');
      setBulkDelSenha('');
    }
    setBulkDelLoading(false);
  }

  const inputClass =
    'w-full bg-surface-container-high border-x-0 border-t-0 border-b-2 border-b-transparent focus:border-b-primary focus:ring-4 focus:ring-primary/20 rounded-t-lg rounded-b-none py-3 px-4 text-sm outline-none transition-all';

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h2 className="text-[1.375rem] font-bold text-primary mb-2">Configurações</h2>
        <p className="text-sm font-medium text-slate-500">Ajuste suas preferências de sistema e perfil de usuário.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[250px_1fr] gap-8">

        {/* Sidebar de abas */}
        <nav className="flex flex-col gap-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all text-left ${
                activeTab === tab.id
                  ? 'bg-surface-container-lowest text-primary font-bold editorial-shadow'
                  : 'hover:bg-surface-container-high text-slate-500 font-medium'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]" data-icon={tab.icon}>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Conteúdo */}
        <div className="space-y-6">

          {/* ═══ PERFIL ═══ */}
          {activeTab === 'perfil' && (
            <>
              <div className="bg-surface-container-lowest p-8 rounded-xl editorial-shadow">
                <h3 className="text-lg font-bold text-primary mb-6">Informações Gerais</h3>
                <div className="flex items-center gap-6 mb-8">
                  <div className="relative">
                    {avatarUrl ? (
                      <img alt="Avatar" className="w-24 h-24 rounded-full object-cover bg-slate-200 ring-4 ring-primary/10" src={avatarUrl} />
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-surface-container-high flex items-center justify-center ring-4 ring-primary/10">
                        <span className="material-symbols-outlined text-[36px] text-slate-400" data-icon="person">person</span>
                      </div>
                    )}
                    <label className="absolute -bottom-1 -right-1 p-1.5 bg-primary text-white rounded-full hover:scale-110 transition-transform cursor-pointer">
                      <span className="material-symbols-outlined text-[16px]" data-icon="photo_camera">photo_camera</span>
                      <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                    </label>
                  </div>
                  <div>
                    <label className="px-4 py-2 bg-surface-container-high rounded-lg text-xs font-bold text-slate-600 hover:bg-surface-container-highest transition-colors cursor-pointer inline-block">
                      {uploadingAvatar ? 'Enviando...' : 'Atualizar Foto'}
                      <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                    </label>
                    <p className="text-[10px] text-slate-400 mt-2">Recomendado: 256x256px JPG, PNG.</p>
                  </div>
                </div>
                <form onSubmit={e => { e.preventDefault(); savePerfil(); }} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">Nome Completo</label>
                      <input type="text" value={perfil.nome} onChange={e => setPerfil(p => ({ ...p, nome: e.target.value }))} className={inputClass} />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">E-mail</label>
                      <input type="email" value={perfil.email} className={inputClass} disabled />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">Cargo / Nível</label>
                      <input type="text" value={perfil.cargo} onChange={e => setPerfil(p => ({ ...p, cargo: e.target.value }))} className={inputClass} />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">Telefone</label>
                      <input type="tel" value={perfil.telefone} onChange={e => setPerfil(p => ({ ...p, telefone: e.target.value }))} className={inputClass} />
                    </div>
                  </div>
                  <div className="pt-6 border-t border-outline-variant/20 flex justify-end items-center gap-4">
                    {perfilSaved && (
                      <span className="text-sm font-bold text-emerald-600 flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">check_circle</span>
                        Salvo com sucesso!
                      </span>
                    )}
                    <button type="submit" disabled={perfilSaving} className="px-6 py-2.5 rounded-full font-bold text-sm bg-primary text-white hover:bg-[#1a2b3c] transition-colors editorial-shadow disabled:opacity-50">
                      {perfilSaving ? 'Salvando...' : 'Salvar Alterações'}
                    </button>
                  </div>
                </form>
              </div>
            </>
          )}

          {/* ═══ SISTEMA ═══ */}
          {activeTab === 'sistema' && tipo === 'administrador' && (
            <div className="bg-surface-container-lowest p-8 rounded-xl editorial-shadow">
              <h3 className="text-lg font-bold text-primary mb-2">Identidade do Sistema</h3>
              <p className="text-sm text-slate-500 mb-8">Configure o título, subtítulo e logotipo exibidos na barra lateral.</p>
              <div className="mb-8">
                <label className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block mb-3">Logotipo</label>
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 rounded-xl bg-surface-container-high flex items-center justify-center overflow-hidden ring-2 ring-outline-variant/20">
                    {sistemaLogoUrl ? (
                      <img src={sistemaLogoUrl} alt="Logo" className="max-w-full max-h-full object-contain" />
                    ) : (
                      <span className="material-symbols-outlined text-[32px] text-slate-400" data-icon="image">image</span>
                    )}
                  </div>
                  <div>
                    <label className="px-4 py-2 bg-surface-container-high rounded-lg text-xs font-bold text-slate-600 hover:bg-surface-container-highest transition-colors cursor-pointer inline-block">
                      {uploadingLogo ? 'Enviando...' : 'Enviar Logotipo'}
                      <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploadingLogo(true);
                        const ext = file.name.split('.').pop();
                        const fileName = `logo-${Date.now()}.${ext}`;
                        const { error } = await supabase.storage.from('avatars').upload(fileName, file, { upsert: true });
                        if (!error) {
                          const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(fileName);
                          setSistemaLogoUrl(urlData.publicUrl);
                          await supabase.from('configuracoes_sistema').update({ logo_url: urlData.publicUrl }).eq('id', 1);
                        }
                        setUploadingLogo(false);
                      }} />
                    </label>
                    {sistemaLogoUrl && (
                      <button onClick={async () => {
                        setSistemaLogoUrl(null);
                        await supabase.from('configuracoes_sistema').update({ logo_url: null }).eq('id', 1);
                      }} className="ml-3 text-xs font-bold text-error hover:underline">Remover</button>
                    )}
                    <p className="text-[10px] text-slate-400 mt-2">PNG ou SVG recomendado.</p>
                  </div>
                </div>
              </div>
              <form onSubmit={async (e) => {
                e.preventDefault();
                setSistemaSaving(true);
                await supabase.from('configuracoes_sistema').update({ titulo: sistemaTitulo.trim(), subtitulo: sistemaSubtitulo.trim() }).eq('id', 1);
                setSistemaSaving(false);
                setSistemaSaved(true);
                setTimeout(() => setSistemaSaved(false), 3000);
                window.dispatchEvent(new Event('config-updated'));
              }} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">Título do Sistema</label>
                  <input type="text" value={sistemaTitulo} onChange={e => setSistemaTitulo(e.target.value)} className={inputClass} placeholder="Ex: Precision Architect" />
                </div>
                <div className="space-y-2">
                  <label className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">Subtítulo</label>
                  <input type="text" value={sistemaSubtitulo} onChange={e => setSistemaSubtitulo(e.target.value)} className={inputClass} placeholder="Ex: Painel de Controle" />
                </div>
                <div className="p-4 bg-primary rounded-xl">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-3">Pré-visualização</p>
                  <div className="flex flex-col items-center text-center gap-2">
                    {sistemaLogoUrl && <img src={sistemaLogoUrl} alt="Preview" className="max-w-[120px] max-h-[48px] w-auto h-auto object-contain" />}
                    <div>
                      <p className="text-sm font-bold text-white">{sistemaTitulo || 'Título'}</p>
                      <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-white/60">{sistemaSubtitulo || 'Subtítulo'}</p>
                    </div>
                  </div>
                </div>
                <div className="pt-6 border-t border-outline-variant/20 flex justify-end items-center gap-4">
                  {sistemaSaved && (
                    <span className="text-sm font-bold text-emerald-600 flex items-center gap-1 animate-pulse">
                      <span className="material-symbols-outlined text-[16px]">check_circle</span> Salvo!
                    </span>
                  )}
                  <button type="submit" disabled={sistemaSaving} className="px-6 py-2.5 rounded-full font-bold text-sm bg-primary text-white hover:bg-[#1a2b3c] transition-colors editorial-shadow disabled:opacity-50">
                    {sistemaSaving ? 'Salvando...' : 'Salvar Configuração'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ═══ AJUDA ═══ */}
          {activeTab === 'ajuda' && tipo === 'administrador' && (
            <div className="bg-surface-container-lowest p-8 rounded-xl editorial-shadow">
              <h3 className="text-lg font-bold text-primary mb-2">Informações de Ajuda</h3>
              <p className="text-sm text-slate-500 mb-8">Configure as informações de contato que aparecerão para os usuários no botão de ajuda.</p>
              
              <form onSubmit={async (e) => { e.preventDefault(); saveAjuda(); }} className="space-y-6 max-w-2xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">Texto de Ajuda (Max 20 car.)</label>
                    <input 
                      type="text" 
                      maxLength={20}
                      value={ajudaTexto} 
                      onChange={e => setAjudaTexto(e.target.value)} 
                      className={inputClass} 
                      placeholder="Ex: Suporte TI" 
                    />
                    <p className="text-[10px] text-slate-400 text-right">{ajudaTexto.length}/20</p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">E-mail de Contato</label>
                    <input 
                      type="email" 
                      value={ajudaEmail} 
                      onChange={e => setAjudaEmail(e.target.value)} 
                      className={inputClass} 
                      placeholder="ajuda@empresa.com" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">Site/Docs</label>
                    <input 
                      type="text" 
                      value={ajudaSite} 
                      onChange={e => setAjudaSite(e.target.value)} 
                      className={inputClass} 
                      placeholder="https://suporte.empresa.com" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">Telefone/WhatsApp</label>
                    <input 
                      type="text" 
                      value={ajudaTelefone} 
                      onChange={e => setAjudaTelefone(e.target.value)} 
                      className={inputClass} 
                      placeholder="(11) 99999-9999" 
                    />
                  </div>
                </div>

                <div className="pt-6 border-t border-outline-variant/20 flex justify-end items-center gap-4">
                  {ajudaSaved && (
                    <span className="text-sm font-bold text-emerald-600 flex items-center gap-1 animate-pulse">
                      <span className="material-symbols-outlined text-[16px]">check_circle</span> Salvo!
                    </span>
                  )}
                  <button type="submit" disabled={ajudaSaving} className="px-6 py-2.5 rounded-full font-bold text-sm bg-primary text-white hover:bg-[#1a2b3c] transition-colors editorial-shadow disabled:opacity-50">
                    {ajudaSaving ? 'Salvando...' : 'Salvar Informações'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ═══ CATEGORIAS ═══ */}
          {activeTab === 'categorias' && tipo === 'administrador' && (
            <div className="bg-surface-container-lowest p-8 rounded-xl editorial-shadow">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-bold text-primary">Categorias de Chamados</h3>
                <span className="text-xs font-bold text-slate-400 bg-surface-container-high px-3 py-1 rounded-full">{categories.length} cadastradas</span>
              </div>
              <p className="text-sm text-slate-500 mb-8">Gerencie as categorias disponíveis para abertura de novos chamados.</p>
              <div className="flex gap-3 mb-8">
                <input type="text" value={newCatName} onChange={e => setNewCatName(e.target.value)} onKeyDown={e => e.key === 'Enter' && addCategory()} placeholder="Nome da nova categoria..." className={`${inputClass} flex-1`} />
                <button onClick={addCategory} disabled={catLoading} className="px-5 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-[#1a2b3c] transition-colors whitespace-nowrap flex items-center gap-2 disabled:opacity-50">
                  <span className="material-symbols-outlined text-[18px]" data-icon="add">add</span>
                  {catLoading ? 'Salvando...' : 'Adicionar'}
                </button>
              </div>
              <ul className="space-y-2">
                {categories.map(cat => (
                  <li key={cat.id} className="flex items-center justify-between p-4 bg-surface-container-high/40 rounded-xl group hover:bg-surface-container-high/70 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl ${cat.cor_bg} ${cat.cor_texto} flex items-center justify-center`}>
                        <span className="material-symbols-outlined text-[20px]" data-icon={cat.icone}>{cat.icone}</span>
                      </div>
                      <span className="text-sm font-semibold text-primary">{cat.nome}</span>
                    </div>
                    <button onClick={() => removeCategory(cat.id)} className="p-2 text-slate-400 hover:text-error hover:bg-error/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all" title="Remover">
                      <span className="material-symbols-outlined text-[20px]" data-icon="delete">delete</span>
                    </button>
                  </li>
                ))}
              </ul>
              {categories.length === 0 && (
                <div className="text-center py-12 text-slate-400">
                  <span className="material-symbols-outlined text-[48px] mb-2 block" data-icon="category">category</span>
                  <p className="text-sm font-medium">Nenhuma categoria cadastrada.</p>
                </div>
              )}
            </div>
          )}

          {/* ═══ STATUS ═══ */}
          {activeTab === 'status' && tipo === 'administrador' && (
            <div className="bg-surface-container-lowest p-8 rounded-xl editorial-shadow">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-bold text-primary">Status de Chamados</h3>
                <span className="text-xs font-bold text-slate-400 bg-surface-container-high px-3 py-1 rounded-full">{statuses.length} cadastrados</span>
              </div>
              <p className="text-sm text-slate-500 mb-8">Defina os status disponíveis no ciclo de vida dos chamados.</p>
              <div className="flex gap-3 mb-8 items-end">
                <div className="flex-1 space-y-2">
                  <label className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">Nome do Status</label>
                  <input type="text" value={newStatusName} onChange={e => setNewStatusName(e.target.value)} onKeyDown={e => e.key === 'Enter' && addStatus()} placeholder="Ex: Em Análise..." className={inputClass} />
                </div>
                <div className="space-y-2">
                  <label className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">Cor</label>
                  <input type="color" value={newStatusColor} onChange={e => setNewStatusColor(e.target.value)} className="w-12 h-[50px] rounded-lg cursor-pointer border-none bg-transparent" />
                </div>
                <button onClick={addStatus} disabled={statusLoading} className="px-5 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-[#1a2b3c] transition-colors whitespace-nowrap flex items-center gap-2 mb-[2px] disabled:opacity-50">
                  <span className="material-symbols-outlined text-[18px]" data-icon="add">add</span>
                  {statusLoading ? 'Salvando...' : 'Adicionar'}
                </button>
              </div>
              <ul className="space-y-2">
                {statuses.map(status => (
                  <li key={status.id} className="flex items-center justify-between p-4 bg-surface-container-high/40 rounded-xl group hover:bg-surface-container-high/70 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-4 h-4 rounded-full ring-4 ring-offset-2" style={{ backgroundColor: status.cor }} />
                      <span className="text-sm font-semibold text-primary">{status.nome}</span>
                      <span className="px-3 py-0.5 rounded-full text-[10px] font-bold text-white" style={{ backgroundColor: status.cor }}>PREVIEW</span>
                    </div>
                    <button onClick={() => removeStatus(status.id)} className="p-2 text-slate-400 hover:text-error hover:bg-error/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all" title="Remover">
                      <span className="material-symbols-outlined text-[20px]" data-icon="delete">delete</span>
                    </button>
                  </li>
                ))}
              </ul>
              {statuses.length === 0 && (
                <div className="text-center py-12 text-slate-400">
                  <span className="material-symbols-outlined text-[48px] mb-2 block" data-icon="flag">flag</span>
                  <p className="text-sm font-medium">Nenhum status cadastrado.</p>
                </div>
              )}
            </div>
          )}

          {/* ═══ USUÁRIOS ═══ */}
          {activeTab === 'usuarios' && tipo === 'administrador' && (
            <div className="bg-surface-container-lowest p-8 rounded-xl editorial-shadow">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-bold text-primary">Gerenciar Usuários</h3>
                <span className="text-xs font-bold text-slate-400 bg-surface-container-high px-3 py-1 rounded-full">{usuarios.length} cadastrados</span>
              </div>
              <p className="text-sm text-slate-500 mb-6">Cadastre, edite e remova usuários do sistema.</p>

              <button onClick={() => setShowNewUser(!showNewUser)} className="mb-6 px-5 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-[#1a2b3c] transition-colors flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]" data-icon={showNewUser ? 'close' : 'person_add'}>{showNewUser ? 'close' : 'person_add'}</span>
                {showNewUser ? 'Cancelar' : 'Novo Usuário'}
              </button>

              {showNewUser && (
                <div className="p-6 bg-surface-container-high/30 rounded-xl mb-6 space-y-4">
                  <h4 className="text-sm font-bold text-primary">Cadastrar Novo Usuário</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input type="text" value={newUser.nome} onChange={e => setNewUser(u => ({ ...u, nome: e.target.value }))} placeholder="Nome completo *" className={inputClass} />
                    <input type="email" value={newUser.email} onChange={e => setNewUser(u => ({ ...u, email: e.target.value }))} placeholder="E-mail" className={inputClass} />
                    <input type="text" value={newUser.usuario} onChange={e => setNewUser(u => ({ ...u, usuario: e.target.value }))} placeholder="Usuário (login) *" className={inputClass} />
                    <input type="text" value={newUser.senha} onChange={e => setNewUser(u => ({ ...u, senha: e.target.value }))} placeholder="Senha *" className={inputClass} />
                    <input type="text" value={newUser.cargo} onChange={e => setNewUser(u => ({ ...u, cargo: e.target.value }))} placeholder="Cargo" className={inputClass} />
                    <select value={newUser.tipo} onChange={e => setNewUser(u => ({ ...u, tipo: e.target.value as TipoUsuario }))} className={`${inputClass} appearance-none`}>
                      <option value="cliente">Cliente</option>
                      <option value="tecnico">Técnico</option>
                      <option value="administrador">Administrador</option>
                    </select>
                  </div>
                  <div className="flex justify-end">
                    <button onClick={createUser} disabled={userSaving} className="px-5 py-2.5 rounded-full bg-primary text-white font-bold text-sm hover:bg-[#1a2b3c] transition-colors disabled:opacity-50">
                      {userSaving ? 'Salvando...' : 'Criar Usuário'}
                    </button>
                  </div>
                </div>
              )}


              {showEditUser && editingUser && (
                <div className="p-6 bg-surface-container-high/30 rounded-xl mb-6 space-y-4 border-2 border-primary/20">
                  <h4 className="text-sm font-bold text-primary">Editar Usuário: {editingUser.nome}</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 ml-1 uppercase">Nome completo *</label>
                      <input type="text" value={editingUser.nome} onChange={e => setEditingUser(u => u ? ({ ...u, nome: e.target.value }) : null)} className={inputClass} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 ml-1 uppercase">E-mail</label>
                      <input type="email" value={editingUser.email} onChange={e => setEditingUser(u => u ? ({ ...u, email: e.target.value }) : null)} className={inputClass} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 ml-1 uppercase">Usuário (login) *</label>
                      <input type="text" value={editingUser.usuario} onChange={e => setEditingUser(u => u ? ({ ...u, usuario: e.target.value }) : null)} className={inputClass} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 ml-1 uppercase">Nova Senha (deixe vazio para manter)</label>
                      <input type="text" value={editUserSenha} onChange={e => setEditUserSenha(e.target.value)} placeholder="Alterar senha..." className={inputClass} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 ml-1 uppercase">Cargo</label>
                      <input type="text" value={editingUser.cargo} onChange={e => setEditingUser(u => u ? ({ ...u, cargo: e.target.value }) : null)} className={inputClass} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 ml-1 uppercase">Telefone</label>
                      <input type="text" value={editingUser.telefone} onChange={e => setEditingUser(u => u ? ({ ...u, telefone: e.target.value }) : null)} className={inputClass} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 ml-1 uppercase">Tipo de Usuário</label>
                      <select value={editingUser.tipo} onChange={e => setEditingUser(u => u ? ({ ...u, tipo: e.target.value as TipoUsuario }) : null)} className={`${inputClass} appearance-none`}>
                        <option value="cliente">Cliente</option>
                        <option value="tecnico">Técnico</option>
                        <option value="administrador">Administrador</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-3 mt-4">
                    <button onClick={() => { setShowEditUser(false); setEditingUser(null); setEditUserSenha(''); }} className="px-5 py-2.5 rounded-full text-slate-500 font-bold text-sm hover:bg-slate-100 transition-colors">
                      Cancelar
                    </button>
                    <button onClick={updateUser} disabled={userSaving} className="px-5 py-2.5 rounded-full bg-primary text-white font-bold text-sm hover:bg-[#1a2b3c] transition-colors disabled:opacity-50">
                      {userSaving ? 'Salvando...' : 'Salvar Alterações'}
                    </button>
                  </div>
                </div>
              )}

              <ul className="space-y-2">
                {usuarios.map(u => (
                  <li key={u.id} className="flex items-center justify-between p-4 bg-surface-container-high/40 rounded-xl group hover:bg-surface-container-high/70 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center">
                        <span className="material-symbols-outlined text-[20px] text-slate-500" data-icon="person">person</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-primary">{u.nome}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${tipoCores[u.tipo]}`}>{tipoLabels[u.tipo]}</span>
                        </div>
                        <p className="text-[11px] text-slate-500">@{u.usuario} · {u.email || 'Sem e-mail'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                      <button onClick={() => { setEditingUser({ ...u }); setEditUserSenha(''); setShowEditUser(true); setShowNewUser(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="p-2 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-lg" title="Editar">
                        <span className="material-symbols-outlined text-[20px]" data-icon="edit">edit</span>
                      </button>
                      {u.id !== userId && (
                        <button onClick={() => removeUser(u.id)} className="p-2 text-slate-400 hover:text-error hover:bg-error/10 rounded-lg" title="Remover">
                          <span className="material-symbols-outlined text-[20px]" data-icon="delete">delete</span>
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* ═══ CHAMADOS ═══ */}
          {activeTab === 'chamados' && tipo === 'administrador' && (
            <div className="bg-surface-container-lowest p-8 rounded-xl editorial-shadow">
              <h3 className="text-lg font-bold text-error mb-2">Manutenção de Chamados</h3>
              <p className="text-sm text-slate-500 mb-8 border-l-4 border-error/20 pl-4 py-2 bg-error/5">
                <strong>Atenção:</strong> Esta área contém funções destrutivas. Use com cautela.
              </p>

              <div className="space-y-6">
                <div className="p-6 border-2 border-error/10 rounded-xl bg-error/[0.02]">
                  <h4 className="text-sm font-bold text-red-700 mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px]">warning</span>
                    Excluir Todos os Chamados
                  </h4>
                  <p className="text-xs text-slate-600 mb-6">
                    Esta ação irá remover permanentemente todos os chamados salvos no banco de dados. 
                    <strong> Esta operação não pode ser desfeita.</strong>
                  </p>

                  <div className="max-w-md space-y-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Confirmar Usuário</label>
                      <input 
                        type="text" 
                        value={bulkDelUser} 
                        onChange={e => setBulkDelUser(e.target.value)} 
                        className={inputClass} 
                        placeholder="Seu usuário administrador"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Confirmar Senha</label>
                      <input 
                        type="password" 
                        value={bulkDelSenha} 
                        onChange={e => setBulkDelSenha(e.target.value)} 
                        className={inputClass} 
                        placeholder="Sua senha"
                      />
                    </div>

                    {bulkDelError && (
                      <p className="text-xs font-bold text-error bg-error/10 p-2 rounded-lg">{bulkDelError}</p>
                    )}

                    {bulkDelSuccess && (
                      <p className="text-xs font-bold text-emerald-600 bg-emerald-50 p-2 rounded-lg flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px]">check_circle</span>
                        Todos os chamados foram excluídos com sucesso.
                      </p>
                    )}

                    <button 
                      onClick={deleteAllChamados} 
                      disabled={bulkDelLoading}
                      className="w-full mt-2 px-6 py-3 rounded-xl bg-error text-white font-bold text-sm hover:bg-red-700 transition-all editorial-shadow disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      <span className="material-symbols-outlined" data-icon="delete_sweep">delete_sweep</span>
                      {bulkDelLoading ? 'Processando...' : 'Excluir Absolutamente Tudo'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ═══ SEGURANÇA ═══ */}
          {activeTab === 'seguranca' && (
            <div className="bg-surface-container-lowest p-8 rounded-xl editorial-shadow">
              <h3 className="text-lg font-bold text-primary mb-2">Alterar Senha</h3>
              <p className="text-sm text-slate-500 mb-8">Troque sua senha de acesso ao sistema.</p>

              <form onSubmit={e => { e.preventDefault(); changeSenha(); }} className="space-y-6 max-w-md">
                <div className="space-y-2">
                  <label className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">Senha Atual</label>
                  <input type="password" value={senhaAtual} onChange={e => setSenhaAtual(e.target.value)} className={inputClass} placeholder="Digite sua senha atual" required />
                </div>
                <div className="space-y-2">
                  <label className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">Nova Senha</label>
                  <input type="password" value={senhaNova} onChange={e => setSenhaNova(e.target.value)} className={inputClass} placeholder="Digite a nova senha" required />
                </div>
                <div className="space-y-2">
                  <label className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-500 block">Confirmar Nova Senha</label>
                  <input type="password" value={senhaConfirm} onChange={e => setSenhaConfirm(e.target.value)} className={inputClass} placeholder="Repita a nova senha" required />
                </div>

                {senhaErro && (
                  <div className="flex items-center gap-2 p-3 bg-error/10 rounded-lg">
                    <span className="material-symbols-outlined text-error text-[18px]" data-icon="error">error</span>
                    <p className="text-sm font-medium text-error">{senhaErro}</p>
                  </div>
                )}

                <div className="pt-6 border-t border-outline-variant/20 flex justify-end items-center gap-4">
                  {senhaSaved && (
                    <span className="text-sm font-bold text-emerald-600 flex items-center gap-1 animate-pulse">
                      <span className="material-symbols-outlined text-[16px]">check_circle</span>
                      Senha alterada!
                    </span>
                  )}
                  <button type="submit" disabled={senhaSaving} className="px-6 py-2.5 rounded-full font-bold text-sm bg-primary text-white hover:bg-[#1a2b3c] transition-colors editorial-shadow disabled:opacity-50">
                    {senhaSaving ? 'Salvando...' : 'Alterar Senha'}
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
