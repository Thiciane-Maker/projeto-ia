import { useEffect, useMemo, useRef, useState } from "react";
import {
  AtSign, Home, Search, Bell, Mail, Bookmark, List, Users, UserRound,
  Plus, Heart, Repeat2, MessageCircle, Share2, MoreHorizontal, Image,
  Smile, CalendarDays, MapPin, BadgeCheck, Send, Hash, Camera,
  SlidersHorizontal, Music2, Check, Pencil, Trash2
} from "lucide-react";

const GROUPS = [
  "SEVENTEEN", "CORTIS", "RIIZE", "&TEAM", "BOYNEXTDOOR", "TWS",
  "Stray Kids", "ENHYPEN", "TXT", "ATEEZ", "NCT", "aespa", "IVE",
  "LE SSERAFIM", "TWICE", "BLACKPINK", "BTS", "NewJeans"
];

const initialPosts = [
  {
    id: 1, user: "mimi", handle: "@mimi_carat", group: "SEVENTEEN",
    time: "12 min", text: "a discografia do seventeen é uma das coisas mais especiais que existem. cada álbum tem uma identidade própria.",
    likes: 2841, reposts: 451, replies: 128, liked: false, reposted: false,
    avatar: "M", verified: true
  },
  {
    id: 2, user: "yoon", handle: "@yooniverse", group: "RIIZE",
    time: "38 min", text: "qual música do riize vocês nunca vão pular? aceito respostas difíceis.",
    likes: 1503, reposts: 237, replies: 96, liked: false, reposted: false,
    avatar: "Y", verified: false
  },
  {
    id: 3, user: "lune", handle: "@lunestar", group: "&TEAM",
    time: "1 h", text: "&TEAM tem uma discografia que merece muito mais reconhecimento. não estou aberta a discussões.",
    likes: 756, reposts: 94, replies: 51, liked: false, reposted: false,
    avatar: "L", verified: false
  },
  {
    id: 4, user: "door", handle: "@onedoor", group: "BOYNEXTDOOR",
    time: "2 h", text: "a energia das performances do BND é outra coisa. não consigo escolher uma favorita.",
    likes: 634, reposts: 82, replies: 24, liked: false, reposted: false,
    avatar: "D", verified: false
  }
];

const starterNotifications = [
  { id: 1, text: "mimi curtiu sua publicação.", time: "5 min", read: false, kind: "like" },
  { id: 2, text: "yoon começou a seguir você.", time: "20 min", read: false, kind: "follow" },
  { id: 3, text: "A comunidade CORTIS publicou uma nova discussão.", time: "1 h", read: true, kind: "community" }
];

const starterMessages = [
  { id: 1, name: "mimi", handle: "@mimi_carat", last: "você viu o comeback?", unread: 2, avatar: "M" },
  { id: 2, name: "yoon", handle: "@yooniverse", last: "qual álbum você prefere?", unread: 0, avatar: "Y" }
];

function readStore(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function App() {
  const [posts, setPosts] = useState(() => readStore("idol_posts", initialPosts));
  const [following, setFollowing] = useState(() => readStore("idol_following", ["SEVENTEEN", "CORTIS", "RIIZE", "&TEAM"]));
  const [followingUsers, setFollowingUsers] = useState(() => readStore("idol_following_users", ["mimi", "yoon", "lune"]));
  const [saved, setSaved] = useState(() => readStore("idol_saved", []));
  const [notifications, setNotifications] = useState(() => readStore("idol_notifications", starterNotifications));
  const [notificationTab, setNotificationTab] = useState("Todas");
  const [messages, setMessages] = useState(() => readStore("idol_messages", starterMessages));
  const [replies, setReplies] = useState(() => readStore("idol_replies", {}));
  const [chatHistory, setChatHistory] = useState(() => readStore("idol_chats", {}));
  const [lists, setLists] = useState(() => readStore("idol_lists", ["Meus favoritos"]));
  const [profile, setProfile] = useState(() => readStore("idol_profile", {
    name: "thici", handle: "@thici_coer", bio: "vivendo entre comebacks, músicas e meus fandoms.",
    location: "Brasil", fandom: "CORTIS"
  }));

  const [page, setPage] = useState("Início");
  const [feedTab, setFeedTab] = useState("Para você");
  const [draft, setDraft] = useState("");
  const [draftImage, setDraftImage] = useState("");
  const [draftGroup, setDraftGroup] = useState("K-pop geral");
  const [search, setSearch] = useState("");
  const [replyText, setReplyText] = useState("");
  const [replyingTo, setReplyingTo] = useState(null);
  const [quoting, setQuoting] = useState(null);
  const [quoteText, setQuoteText] = useState("");
  const [menuPost, setMenuPost] = useState(null);
  const [activeChat, setActiveChat] = useState("mimi");
  const [chatDraft, setChatDraft] = useState("");
  const [editingProfile, setEditingProfile] = useState(false);
  const [editingCover, setEditingCover] = useState(false);
  const [coverTheme, setCoverTheme] = useState(() => readStore("idol_cover_theme", "rose"));
  const [profileTab, setProfileTab] = useState("Publicações");
  const [listDraft, setListDraft] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState("");
  const [composerFocusPending, setComposerFocusPending] = useState(false);
  const composerRef = useRef(null);
  const photoInputRef = useRef(null);
  const notifyTimer = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem("idol_posts", JSON.stringify(posts));
    } catch (error) {
      console.error("Could not save posts to browser storage.", error);
      notify("Não foi possível salvar. O armazenamento do navegador está cheio.");
    }
  }, [posts]);
  useEffect(() => localStorage.setItem("idol_following", JSON.stringify(following)), [following]);
  useEffect(() => localStorage.setItem("idol_following_users", JSON.stringify(followingUsers)), [followingUsers]);
  useEffect(() => localStorage.setItem("idol_saved", JSON.stringify(saved)), [saved]);
  useEffect(() => localStorage.setItem("idol_notifications", JSON.stringify(notifications)), [notifications]);
  useEffect(() => localStorage.setItem("idol_messages", JSON.stringify(messages)), [messages]);
  useEffect(() => localStorage.setItem("idol_replies", JSON.stringify(replies)), [replies]);
  useEffect(() => localStorage.setItem("idol_chats", JSON.stringify(chatHistory)), [chatHistory]);
  useEffect(() => localStorage.setItem("idol_lists", JSON.stringify(lists)), [lists]);
  useEffect(() => localStorage.setItem("idol_profile", JSON.stringify(profile)), [profile]);
  useEffect(() => localStorage.setItem("idol_cover_theme", JSON.stringify(coverTheme)), [coverTheme]);
  useEffect(() => () => window.clearTimeout(notifyTimer.current), []);
  useEffect(() => {
    if (composerFocusPending && page === "Início") {
      composerRef.current?.focus();
      setComposerFocusPending(false);
    }
  }, [composerFocusPending, page]);

  function notify(message) {
    setToast(message);
    window.clearTimeout(notifyTimer.current);
    notifyTimer.current = window.setTimeout(() => setToast(""), 2200);
  }

  const navItems = [
    ["Início", Home], ["Explorar", Search], ["Notificações", Bell],
    ["Mensagens", Mail], ["Salvos", Bookmark], ["Listas", List],
    ["Comunidades", Users], ["Perfil", UserRound]
  ];

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesSearch = `${post.text} ${post.user} ${post.group} ${post.handle}`.toLowerCase().includes(search.toLowerCase());
      const matchesTab = feedTab === "Para você" || following.includes(post.group) || followingUsers.includes(post.user);
      return matchesSearch && matchesTab;
    });
  }, [posts, search, feedTab, following, followingUsers]);

  const visibleNotifications = notificationTab === "Todas"
    ? notifications
    : notifications.filter((notification) => !notification.read);

  function openComposer() {
    setMobileNav(false);
    setComposerFocusPending(true);
    setPage("Início");
  }

  function openConversation(name) {
    setActiveChat(name);
    setMessages((current) => current.map((message) => message.name === name
      ? { ...message, unread: 0 }
      : message));
  }

  function startNewConversation() {
    if (!messages.some((message) => message.name === "lune")) {
      setMessages((current) => [...current, {
        id: Date.now(), name: "lune", handle: "@lunestar",
        last: "Conversa iniciada", unread: 0, avatar: "L"
      }]);
    }
    openConversation("lune");
  }

  function addList() {
    const name = listDraft.trim();
    if (!name) return;
    if (lists.some((list) => list.toLocaleLowerCase() === name.toLocaleLowerCase())) {
      notify("Essa lista já existe.");
      return;
    }
    setLists((current) => [...current, name]);
    setListDraft("");
  }

  function selectPhoto(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      notify("Escolha uma imagem PNG, JPG, WEBP ou GIF.");
      return;
    }
    if (file.size > 1024 * 1024) {
      notify("A imagem deve ter no máximo 1 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        notify("Não foi possível carregar essa imagem.");
        return;
      }
      setDraftImage(reader.result);
    };
    reader.onerror = () => notify("Não foi possível carregar essa imagem.");
    reader.readAsDataURL(file);
  }

  function publishPost() {
    if (!draft.trim() && !draftImage) return;
    const newPost = {
      id: Date.now(), user: profile.name, handle: profile.handle,
      group: draftGroup, time: "agora", text: draft.trim(),
      likes: 0, reposts: 0, replies: 0, liked: false, reposted: false,
      avatar: profile.name.slice(0, 1).toUpperCase(), verified: false, image: draftImage || null
    };
    setPosts((current) => [newPost, ...current]);
    setDraft("");
    setDraftImage("");
    setPage("Início");
    notify("Sua publicação foi enviada!");
  }

  function toggleLike(postId) {
    setPosts((current) => current.map((post) => post.id === postId
      ? { ...post, liked: !post.liked, likes: post.likes + (post.liked ? -1 : 1) }
      : post));
  }

  function toggleRepost(postId) {
    setPosts((current) => current.map((post) => post.id === postId
      ? { ...post, reposted: !post.reposted, reposts: post.reposts + (post.reposted ? -1 : 1) }
      : post));
  }

  function addReply(postId) {
    if (!replyText.trim()) return;
    setReplies((current) => ({
      ...current,
      [postId]: [...(current[postId] || []), {
        id: Date.now(), user: profile.name, handle: profile.handle, text: replyText.trim()
      }]
    }));
    setPosts((current) => current.map((post) => post.id === postId ? { ...post, replies: post.replies + 1 } : post));
    setReplyText("");
    setReplyingTo(null);
    notify("Resposta publicada!");
  }

  function publishQuote(post) {
    if (!quoteText.trim()) return;
    const quotePost = {
      id: Date.now(), user: profile.name, handle: profile.handle, group: "Repost",
      time: "agora", text: quoteText.trim() + `\n\n↳ ${post.handle}: ${post.text}`,
      likes: 0, reposts: 0, replies: 0, liked: false, reposted: false,
      avatar: profile.name.slice(0, 1).toUpperCase(), verified: false
    };
    setPosts((current) => [quotePost, ...current]);
    setQuoteText("");
    setQuoting(null);
    notify("Repost com comentário publicado!");
  }

  function toggleSave(postId) {
    setSaved((current) => current.includes(postId) ? current.filter((id) => id !== postId) : [...current, postId]);
    notify(saved.includes(postId) ? "Removido dos salvos." : "Adicionado aos salvos.");
  }

  function toggleFollowGroup(group) {
    setFollowing((current) => current.includes(group) ? current.filter((item) => item !== group) : [...current, group]);
  }

  function toggleFollowUser(name) {
    setFollowingUsers((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name]);
  }

  function sendMessage() {
    if (!chatDraft.trim()) return;
    setChatHistory((current) => ({
      ...current,
      [activeChat]: [...(current[activeChat] || []), { id: Date.now(), from: profile.name, text: chatDraft.trim(), time: "agora" }]
    }));
    setMessages((current) => current.map((message) => message.name === activeChat
      ? { ...message, last: chatDraft.trim(), unread: 0 } : message));
    setChatDraft("");
  }

  const trends = [
    { tag: "#CORTIS", count: "12,8 mil publicações", category: "K-pop · Em alta" },
    { tag: "SEVENTEEN", count: "8.421 publicações", category: "Música · Em alta" },
    { tag: "#RIIZE", count: "6.208 publicações", category: "K-pop · Brasil" },
    { tag: "COMEBACK", count: "4.912 publicações", category: "Música · Tendência" },
    { tag: "BOYNEXTDOOR", count: "3.804 publicações", category: "K-pop · Em alta" }
  ];

  function renderPost(post) {
    return (
      <article className="post" key={post.id}>
        <div className="post-top">
          <div className="avatar">{post.avatar || post.user.slice(0, 1).toUpperCase()}</div>
          <div className="post-author">
            <div className="author-line">
              <strong>{post.user}</strong>
              {post.verified && <BadgeCheck size={15} className="verified" />}
              <span>{post.handle} · {post.time}</span>
            </div>
            <span className="post-group">{post.group}</span>
          </div>
          <button className="icon-button" aria-label="Mais opções" onClick={() => setMenuPost(menuPost === post.id ? null : post.id)}>
            <MoreHorizontal size={19} />
          </button>
        </div>
        {menuPost === post.id && (
          <div className="post-menu">
            <button onClick={() => { toggleSave(post.id); setMenuPost(null); }}><Bookmark size={15}/> {saved.includes(post.id) ? "Remover dos salvos" : "Salvar publicação"}</button>
            <button onClick={() => {
              setPosts((current) => current.filter((item) => item.id !== post.id));
              setSaved((current) => current.filter((id) => id !== post.id));
              setReplies((current) => {
                const remaining = { ...current };
                delete remaining[post.id];
                return remaining;
              });
              setMenuPost(null);
              notify("Publicação ocultada.");
            }}><Trash2 size={15}/> Ocultar publicação</button>
          </div>
        )}
        {post.text && <p className="post-text">{post.text}</p>}
        {post.image && <img className="post-media" src={post.image} alt={`Imagem publicada por ${post.user}`} loading="lazy"/>}
        <div className="post-actions">
          <button onClick={() => setReplyingTo(replyingTo === post.id ? null : post.id)} aria-label="Responder">
            <MessageCircle size={17}/><span>{post.replies}</span>
          </button>
          <button className={post.reposted ? "active-green" : ""} onClick={() => toggleRepost(post.id)} aria-label="Repostar">
            <Repeat2 size={17}/><span>{post.reposts}</span>
          </button>
          <button className={post.liked ? "active-pink" : ""} onClick={() => toggleLike(post.id)} aria-label="Curtir">
            <Heart size={17} fill={post.liked ? "currentColor" : "none"}/><span>{post.likes.toLocaleString("pt-BR")}</span>
          </button>
          <button className={saved.includes(post.id) ? "active-pink" : ""} onClick={() => toggleSave(post.id)} aria-label="Salvar">
            <Bookmark size={17} fill={saved.includes(post.id) ? "currentColor" : "none"}/>
          </button>
          <button onClick={() => { setQuoting(post.id); setQuoteText(""); }} aria-label="Citar publicação"><Share2 size={17}/></button>
        </div>
        {quoting === post.id && (
          <div className="inline-composer quote-composer">
            <textarea autoFocus value={quoteText} onChange={(event) => setQuoteText(event.target.value)} placeholder="Adicione um comentário ao seu repost..." />
            <div className="quoted-post"><b>{post.handle}</b><p>{post.text}</p></div>
            <div className="composer-bottom"><span></span><button className="primary-button small" disabled={!quoteText.trim()} onClick={() => publishQuote(post)}>Repostar</button></div>
          </div>
        )}
        {replyingTo === post.id && (
          <div className="inline-composer">
            <textarea autoFocus value={replyText} onChange={(event) => setReplyText(event.target.value)} placeholder="Escreva uma resposta..." />
            <div className="composer-bottom"><span></span><button className="primary-button small" disabled={!replyText.trim()} onClick={() => addReply(post.id)}>Responder</button></div>
          </div>
        )}
        {(replies[post.id] || []).map((reply) => (
          <div className="reply-item" key={reply.id}><b>{reply.handle}</b><p>{reply.text}</p></div>
        ))}
      </article>
    );
  }

  function renderMain() {
    if (page === "Início") return (
      <>
        <div className="page-heading"><h1>Página inicial</h1><button className="icon-button" aria-label="Alternar feed" title="Alternar entre Para você e Seguindo" onClick={() => setFeedTab((current) => current === "Para você" ? "Seguindo" : "Para você")}><SlidersHorizontal size={19}/></button></div>
        <div className="feed-tabs">
          {["Para você", "Seguindo"].map((tab) => <button key={tab} className={feedTab === tab ? "selected" : ""} onClick={() => setFeedTab(tab)}>{tab}</button>)}
        </div>
        <Composer draft={draft} setDraft={setDraft} draftImage={draftImage} setDraftImage={setDraftImage} fileInputRef={photoInputRef} onSelectPhoto={selectPhoto} group={draftGroup} setGroup={setDraftGroup} publish={publishPost} profile={profile} notify={notify} textareaRef={composerRef}/>
        <div className="feed-search"><Search size={17}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Pesquisar publicações no K-pop"/></div>
        {filteredPosts.length ? filteredPosts.map(renderPost) : <EmptyState title="Nada por aqui ainda" text="Tente mudar sua busca ou seguir mais fandoms."/>}
      </>
    );

    if (page === "Explorar") return (
      <>
        <div className="page-heading"><h1>Explorar</h1></div>
        <div className="feed-search"><Search size={17}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar grupos, idols, hashtags..."/></div>
        <div className="section-title"><Hash size={18}/> Tendências do K-pop</div>
        {trends.filter((trend) => `${trend.tag} ${trend.category}`.toLowerCase().includes(search.toLowerCase())).map((trend, index) => (
          <button className="trend-row" key={trend.tag} onClick={() => { setSearch(trend.tag); setPage("Início"); }}>
            <span className="muted">{trend.category} · {index + 1}</span><b>{trend.tag}</b><span className="muted">{trend.count}</span>
          </button>
        ))}
        <div className="section-title"><Music2 size={18}/> Descubra grupos</div>
        <div className="group-grid">
          {GROUPS.filter((group) => group.toLowerCase().includes(search.toLowerCase())).map((group) => (
            <div className="group-card" key={group}><div className="group-icon"><Music2 size={19}/></div><b>{group}</b><button className={following.includes(group) ? "follow-button following" : "follow-button"} onClick={() => toggleFollowGroup(group)}>{following.includes(group) ? "Seguindo" : "Seguir"}</button></div>
          ))}
        </div>
      </>
    );

    if (page === "Notificações") return (
      <>
        <div className="page-heading"><h1>Notificações</h1><button className="text-button" onClick={() => setNotifications((current) => current.map((item) => ({ ...item, read: true })))}>Marcar como lidas</button></div>
        <div className="feed-tabs">
          {["Todas", "Não lidas"].map((tab) => (
            <button key={tab} className={notificationTab === tab ? "selected" : ""} onClick={() => setNotificationTab(tab)}>{tab}</button>
          ))}
        </div>
        {visibleNotifications.map((item) => <div className={`notification ${item.read ? "" : "unread"}`} key={item.id}><div className="notification-icon"><Bell size={18}/></div><div><p>{item.text}</p><span className="muted">{item.time}</span></div>{!item.read && <i/>}</div>)}
        {!visibleNotifications.length && <EmptyState title={notificationTab === "Todas" ? "Você está em dia!" : "Nenhuma notificação não lida"} text="Quando houver novidades, elas aparecerão aqui."/>}
      </>
    );

    if (page === "Mensagens") return (
      <>
        <div className="page-heading"><h1>Mensagens</h1><button className="icon-button" aria-label="Nova conversa" title="Iniciar conversa com lune" onClick={startNewConversation}><Mail size={19}/></button></div>
        <div className="messages-layout">
          <div className="conversation-list">
            {messages.map((message) => <button key={message.id} className={`conversation ${activeChat === message.name ? "chosen" : ""}`} onClick={() => openConversation(message.name)}><div className="avatar">{message.avatar}</div><div><b>{message.name}</b><span>{message.last}</span></div>{message.unread > 0 && <i>{message.unread}</i>}</button>)}
          </div>
          <div className="chat-panel">
            <div className="chat-heading"><div className="avatar">{activeChat.slice(0, 1).toUpperCase()}</div><div><b>{activeChat}</b><span className="muted">Conversa privada</span></div></div>
            <div className="chat-messages">
              {(chatHistory[activeChat] || []).map((message) => <div className={`chat-bubble ${message.from === profile.name ? "mine" : ""}`} key={message.id}>{message.text}<small>{message.time}</small></div>)}
              {!(chatHistory[activeChat] || []).length && <p className="muted chat-empty">Esta é uma conversa demonstrativa. Envie uma mensagem para começar.</p>}
            </div>
            <div className="chat-input"><input value={chatDraft} onChange={(event) => setChatDraft(event.target.value)} onKeyDown={(event) => event.key === "Enter" && sendMessage()} placeholder="Escreva uma mensagem..."/><button className="primary-button icon-send" onClick={sendMessage} disabled={!chatDraft.trim()}><Send size={17}/></button></div>
          </div>
        </div>
      </>
    );

    if (page === "Salvos") return (
      <>
        <div className="page-heading"><h1>Itens salvos</h1></div>
        {posts.filter((post) => saved.includes(post.id)).map(renderPost)}
        {!saved.length && <EmptyState title="Nenhuma publicação salva" text="Guarde publicações para encontrar depois."/>}
      </>
    );

    if (page === "Listas") return (
      <>
        <div className="page-heading"><h1>Listas</h1></div>
        <div className="list-create"><input value={listDraft} onChange={(event) => setListDraft(event.target.value)} placeholder="Nome da nova lista"/><button className="primary-button" disabled={!listDraft.trim()} onClick={addList}>Criar</button></div>
        {lists.map((list) => <div className="list-card" key={list}><div className="list-cover"><List size={23}/></div><div><b>{list}</b><span className="muted">Lista pessoal · {followingUsers.length} perfis acompanhados</span></div><button className="icon-button" onClick={() => setLists((current) => current.filter((item) => item !== list))}><Trash2 size={17}/></button></div>)}
      </>
    );

    if (page === "Comunidades") return (
      <>
        <div className="page-heading"><h1>Comunidades</h1></div>
        <p className="page-description">Encontre fãs que compartilham seus interesses e acompanhe as conversas de cada fandom.</p>
        <div className="group-grid">
          {GROUPS.map((group) => <div className="group-card" key={group}><div className="group-icon"><Users size={19}/></div><b>{group}</b><span className="muted">Comunidade de fãs</span><button className={following.includes(group) ? "follow-button following" : "follow-button"} onClick={() => toggleFollowGroup(group)}>{following.includes(group) ? "Participando" : "Participar"}</button></div>)}
        </div>
      </>
    );

    if (page === "Perfil") return (
      <>
        <div className={`profile-cover cover-${coverTheme}`}>
          <button className="cover-edit" aria-label={editingCover ? "Fechar opções da capa" : "Editar capa"} aria-expanded={editingCover} onClick={() => setEditingCover(!editingCover)}><Camera size={17}/></button>
          {editingCover && (
            <div className="cover-options" role="group" aria-label="Temas da capa">
              {[
                { id: "rose", label: "Rosa" },
                { id: "lavender", label: "Lilás" },
                { id: "sky", label: "Azul" }
              ].map((theme) => (
                <button type="button" key={theme.id} className={coverTheme === theme.id ? "selected" : ""} aria-pressed={coverTheme === theme.id} onClick={() => setCoverTheme(theme.id)}>{theme.label}</button>
              ))}
            </div>
          )}
        </div>
        <div className="profile-actions"><div className="profile-avatar">{profile.name.slice(0, 1).toUpperCase()}</div><button className="outline-button" onClick={() => setEditingProfile(!editingProfile)}><Pencil size={15}/> Editar perfil</button></div>
        <div className="profile-info"><h1>{profile.name}</h1><span className="muted">{profile.handle}</span><p>{profile.bio}</p><div className="profile-meta"><span><MapPin size={14}/>{profile.location}</span><span><Music2 size={14}/>{profile.fandom}</span><span><CalendarDays size={14}/>Entrou em dezembro de 2026</span></div><div className="profile-stats"><b>{posts.filter((post) => post.user === profile.name).length} <span>Publicações</span></b><b>{followingUsers.length} <span>Seguindo</span></b><b>128 <span>Seguidores</span></b></div></div>
        {editingProfile && <div className="edit-profile"><label>Nome de usuário<input value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })}/></label><label>Identificador<input value={profile.handle} onChange={(event) => setProfile({ ...profile, handle: event.target.value })}/></label><label>Biografia<textarea value={profile.bio} onChange={(event) => setProfile({ ...profile, bio: event.target.value })}/></label><label>Localização<input value={profile.location} onChange={(event) => setProfile({ ...profile, location: event.target.value })}/></label><label>Fandom principal<select value={profile.fandom} onChange={(event) => setProfile({ ...profile, fandom: event.target.value })}>{GROUPS.map((group) => <option key={group}>{group}</option>)}</select></label><button className="primary-button" onClick={() => { setEditingProfile(false); notify("Perfil atualizado!"); }}>Salvar alterações</button></div>}
        <div className="feed-tabs profile-tabs">{["Publicações", "Respostas", "Curtidas", "Mídia"].map((tab) => <button className={profileTab === tab ? "selected" : ""} key={tab} onClick={() => setProfileTab(tab)}>{tab}</button>)}</div>
        {posts.filter((post) => profileTab === "Publicações" ? post.user === profile.name : profileTab === "Curtidas" ? post.liked : profileTab === "Respostas" ? Boolean(replies[post.id]?.length) : false).map(renderPost)}
        {profileTab === "Mídia" && <EmptyState title="Nenhuma mídia publicada" text="Fotos e vídeos que você publicar aparecerão aqui."/>}
      </>
    );

    return <EmptyState title="Página não encontrada" text="Volte para a página inicial."/>;
  }

  return (
    <div className="app-shell">
      {mobileNav && <button className="mobile-nav-backdrop" aria-label="Fechar menu" onClick={() => setMobileNav(false)}/>}
      <aside className={`left-sidebar ${mobileNav ? "mobile-open" : ""}`}>
        <div className="brand"><div className="brand-mark"><AtSign size={23}/></div><div><b>idol.twt</b><span>THE K-POP NETWORK</span></div></div>
        <nav className="main-nav">
          {navItems.map(([label, Icon]) => (
            <button key={label} className={page === label ? "nav-item active" : "nav-item"} onClick={() => { setPage(label); setMobileNav(false); }}>
              <Icon size={21}/><span>{label}</span>{label === "Notificações" && notifications.some((item) => !item.read) && <i className="nav-dot"/>}
            </button>
          ))}
        </nav>
        <button className="primary-button compose-sidebar" onClick={openComposer}>Publicar</button>
        <button className="account-mini" onClick={() => { setPage("Perfil"); setMobileNav(false); }}><div className="avatar">{profile.name.slice(0,1).toUpperCase()}</div><div><b>{profile.name}</b><span>{profile.handle}</span></div><MoreHorizontal size={18}/></button>
      </aside>

      <main className="main-column">
        <div className="mobile-topbar">
          <button className="icon-button" aria-label={mobileNav ? "Fechar menu" : "Abrir menu"} aria-expanded={mobileNav} onClick={() => setMobileNav(!mobileNav)}><List size={21}/></button>
          <div className="brand compact"><div className="brand-mark"><AtSign size={19}/></div><b>idol.twt</b></div>
          <button className="icon-button" onClick={() => setPage("Perfil")}><UserRound size={20}/></button>
        </div>
        {renderMain()}
      </main>

      <aside className="right-sidebar">
        <div className="search-box"><Search size={18}/><input value={search} onChange={(event) => setSearch(event.target.value)} onFocus={() => setPage("Explorar")} placeholder="Buscar no idol.twt"/></div>
        <section className="side-card">
          <h2>O que está acontecendo</h2>
          {trends.map((trend, index) => <button className="side-trend" key={trend.tag} onClick={() => { setSearch(trend.tag); setPage("Explorar"); }}><span>{trend.category} · {index + 1}</span><b>{trend.tag}</b><small>{trend.count}</small><MoreHorizontal size={16}/></button>)}
          <button className="show-more" onClick={() => setPage("Explorar")}>Mostrar mais</button>
        </section>
        <section className="side-card">
          <h2>Quem seguir</h2>
          {[
            { name: "mimi", handle: "@mimi_carat", fandom: "CARAT · SEVENTEEN", avatar: "M" },
            { name: "yoon", handle: "@yooniverse", fandom: "BRIIZE · RIIZE", avatar: "Y" },
            { name: "lune", handle: "@lunestar", fandom: "LUNÉ · &TEAM", avatar: "L" }
          ].map((person) => <div className="suggestion" key={person.name}><div className="avatar">{person.avatar}</div><div className="suggestion-info"><b>{person.name}</b><span>{person.fandom}</span></div><button className={followingUsers.includes(person.name) ? "mini-follow following" : "mini-follow"} onClick={() => toggleFollowUser(person.name)}>{followingUsers.includes(person.name) ? "Seguindo" : "Seguir"}</button></div>)}
        </section>
        <div className="footer-links">Sobre · Regras · Privacidade · Termos<br/>© 2026 idol.twt</div>
      </aside>
      <button className="mobile-compose" aria-label="Criar publicação" onClick={openComposer}><Plus size={24}/></button>
      {toast && <div className="toast"><Check size={17}/>{toast}</div>}
    </div>
  );
}

function Composer({ draft, setDraft, draftImage, setDraftImage, fileInputRef, onSelectPhoto, group, setGroup, publish, profile, notify, textareaRef }) {
  function appendToDraft(text) {
    const separator = draft && !draft.endsWith(" ") ? " " : "";
    const nextDraft = `${draft}${separator}${text}`;
    if (nextDraft.length > 280) {
      notify("A publicação pode ter no máximo 280 caracteres.");
      return;
    }
    setDraft(nextDraft);
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
      textareaRef.current?.setSelectionRange(nextDraft.length, nextDraft.length);
    });
  }

  return (
    <div className="composer">
      <div className="avatar">{profile.name.slice(0, 1).toUpperCase()}</div>
      <div className="composer-content">
        <input ref={fileInputRef} className="hidden-file-input" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={onSelectPhoto}/>
        <textarea ref={textareaRef} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="O que está acontecendo no K-pop?" maxLength={280}/>
        {draftImage && <div className="media-preview"><img src={draftImage} alt="Prévia da imagem da publicação"/><button type="button" className="icon-button" aria-label="Remover imagem" onClick={() => setDraftImage("")}><Trash2 size={16}/></button></div>}
        <div className="composer-options">
          <div className="composer-tools">
            <button type="button" className="tool-label" aria-label="Adicionar foto" onClick={() => fileInputRef.current?.click()}><Image size={17}/><span>Foto</span></button>
            <button type="button" className="tool-label" aria-label="Inserir emoji" onClick={() => appendToDraft("😊")}><Smile size={17}/><span>Emoji</span></button>
            <button type="button" className="tool-label" aria-label="Inserir hashtag" onClick={() => appendToDraft("#")}><Hash size={17}/><span>Hashtag</span></button>
          </div>
          <select value={group} onChange={(event) => setGroup(event.target.value)}><option>K-pop geral</option>{GROUPS.map((item) => <option key={item}>{item}</option>)}</select>
          <button className="primary-button small" onClick={publish} disabled={!draft.trim() && !draftImage}>Publicar</button>
        </div>
        <div className="character-count">{draft.length}/280</div>
      </div>
    </div>
  );
}

function EmptyState({ title, text }) {
  return <div className="empty-state"><div className="empty-icon"><AtSign size={25}/></div><h2>{title}</h2><p>{text}</p></div>;
}

export default App;