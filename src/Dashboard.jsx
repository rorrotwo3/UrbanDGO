import { useState, useEffect } from "react";
import { supabase } from "./supabase"; 
import { Avatar, Button, Card, Tabs, ToggleButton, Chip, CloseButton, Popover, PopoverTrigger, PopoverContent } from "@heroui/react";
import { Settings, Heart, Bookmark, MessageCircle, MapPin, Plus, Circle, Share2, Star, Navigation, Clock, ExternalLink, Flame, Megaphone, Ticket, Filter, ArrowUpDown } from "lucide-react";
import { QRCodeSVG } from 'qrcode.react'; 

// --- DATOS DEL MAPA ---
const LUGARES_MAPA = [
  {
    id: 1, name: "Catedral Basílica Menor", label: "Monumento", category: "Sitio Histórico",
    rating: 4.9, reviews: 12453, hours: "08:00 AM - 08:00 PM",
    image: "/images/turismo-rodeo.jpg", top: "45%", left: "48%"
  },
  {
    id: 2, name: "Teleférico Durango", label: "Turismo", category: "Atracción",
    rating: 4.8, reviews: 8234, hours: "10:00 AM - 09:00 PM",
    image: "/images/turismo-beis.jpg", top: "35%", left: "30%"
  }
];

const getTypeColor = (type) => {
  switch(type) {
    case 'evento': return 'warning';
    case 'emprendimiento': return 'success';
    case 'turismo': return 'primary';
    default: return 'default';
  }
};

const formatDate = (dateString) => {
  if (!dateString) return { day: '??', month: '---' };
  const date = new Date(dateString);
  const month = date.toLocaleString('es-MX', { month: 'short' }).toUpperCase();
  const day = date.getDate().toString().padStart(2, '0');
  return { day, month };
};

// --- NUEVA FUNCIÓN PARA VALIDAR SI ES HOY ---
const isToday = (dateStr) => {
  if (!dateStr) return false;
  const today = new Date();
  const [year, month, day] = dateStr.split('T')[0].split('-');
  return today.getFullYear() === parseInt(year) &&
         today.getMonth() + 1 === parseInt(month) &&
         today.getDate() === parseInt(day);
};

export default function Dashboard({ onIrACrear, onIrAPerfil }) {
  // --- ESTADOS ORIGINALES ---
  const [publicaciones, setPublicaciones] = useState([]);
  const [eventosMes, setEventosMes] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [postSeleccionado, setPostSeleccionado] = useState(null);

  // --- ESTADOS DE VISTAS Y GESTIÓN B2B ---
  const [selectedTab, setSelectedTab] = useState("explorar"); 
  const [anunciosEscasez, setAnunciosEscasez] = useState({}); 

  // --- NUEVOS ESTADOS DE FILTROS ---
  const [availableTags, setAvailableTags] = useState([]); 
  const [selectedEventTags, setSelectedEventTags] = useState([]);
  const [sortEventos, setSortEventos] = useState("proximos"); 
  
  const [selectedComunidadTags, setSelectedComunidadTags] = useState([]);
  const [sortComunidad, setSortComunidad] = useState("recientes"); 
  const [filterCategoriaComunidad, setFilterCategoriaComunidad] = useState("todos");

  useEffect(() => {
    const fetchPosts = async () => {
      const { data, error } = await supabase.from('posts').select('*');
      if (!error && data) {
        // Filtrar y ordenar eventos para el dashboard original
        const eventos = data
          .filter(post => post.type === 'evento' && post.event_date)
          .sort((a, b) => new Date(a.event_date) - new Date(b.event_date));
        
        setEventosMes(eventos);
        setPublicaciones(data); 

        // Extraer todos los tags únicos de la base de datos
        const tagsUnicos = new Set();
        data.forEach(post => {
          if (post.tags && Array.isArray(post.tags)) {
            post.tags.forEach(tag => tagsUnicos.add(tag.toLowerCase()));
          }
        });
        
        // Si no hay tags en BD, agregamos unos por defecto para la simulación
        let tagsArray = Array.from(tagsUnicos);
        if(tagsArray.length === 0) {
            tagsArray = ["música", "tecnología", "comida", "arte", "cultura", "negocios"];
        }
        setAvailableTags(tagsArray);
      }
    };
    fetchPosts();
  }, []);

  const handleOpenPost = (post) => {
    setPostSeleccionado(post);
    setIsModalOpen(true);
  };

  const handleClosePost = () => {
    setIsModalOpen(false);
    setTimeout(() => setPostSeleccionado(null), 300); 
  };

  const toggleAnuncioEscasez = (id) => {
    setAnunciosEscasez(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // --- LÓGICA DE FILTRADO (EVENTOS Y COMUNIDAD) ---
  const toggleEventTag = (tag) => {
    setSelectedEventTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const toggleComunidadTag = (tag) => {
    setSelectedComunidadTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  // Filtrado final de Eventos
  const filteredEventosTab = eventosMes
    .filter(ev => {
      if (selectedEventTags.length === 0) return true;
      const postTags = ev.tags || ["música", "cultura"]; 
      return selectedEventTags.some(tag => postTags.includes(tag));
    })
    .sort((a, b) => {
      const dateA = new Date(a.event_date);
      const dateB = new Date(b.event_date);
      return sortEventos === "proximos" ? dateA - dateB : dateB - dateA;
    });

  // Filtrado final de Comunidad
  const filteredComunidadTab = publicaciones
    .filter(p => filterCategoriaComunidad === "todos" || p.type === filterCategoriaComunidad)
    .filter(p => {
      if (selectedComunidadTags.length === 0) return true;
      const postTags = p.tags || ["comida", "negocios", "arte"];
      return selectedComunidadTags.some(tag => postTags.includes(tag));
    })
    .sort((a, b) => {
      return sortComunidad === "recientes" ? b.id - a.id : a.id - b.id;
    });

  // VERIFICAMOS SI HAY EVENTOS HOY
  const hasEventToday = eventosMes.some(ev => isToday(ev.event_date));


  // --- COMPONENTES REUTILIZABLES ---
  const PublicationCard = ({ data, hideTypeChip = false }) => (
    <Card className="w-full bg-white border-none shadow-sm hover:shadow-lg transition-all hover:-translate-y-1 rounded-2xl overflow-hidden flex flex-col h-full min-w-[280px]">
      <div onClick={() => handleOpenPost(data)} className="cursor-pointer flex flex-col flex-grow">
        <div className="relative h-48 w-full">
          <img src={data.image_url} alt={data.title} className="w-full h-full object-cover" />
          {!hideTypeChip && (
            <div className="absolute top-3 left-3">
              <Chip size="sm" color={getTypeColor(data.type)} variant="flat" className="font-bold backdrop-blur-md bg-white/90">
                <div className="flex items-center gap-1.5">
                  <Circle className="size-2.5 fill-current" />
                  <span className="capitalize">{data.type}</span>
                </div>
              </Chip>
            </div>
          )}
        </div>
        <div className="p-4 flex flex-col flex-grow gap-1.5">
          <h3 className="text-lg font-bold text-gray-900 leading-tight line-clamp-2 text-left">{data.title}</h3>
          <div className="flex items-center text-gray-400 text-xs mt-1">
            <MapPin className="size-3.5 mr-1 flex-shrink-0" />
            <span className="truncate">{data.location}</span>
          </div>
        </div>
      </div>

      <div className="px-4 pb-4 pt-2 flex justify-between items-center border-t border-gray-50">
        <div className="flex items-center gap-3 text-gray-400 text-xs">
          <div className="flex items-center gap-0.5">
            <ToggleButton isIconOnly aria-label="Like" variant="ghost" size="sm" className="hover:text-danger">
              <Heart className="size-4" />
            </ToggleButton>
            <span>{data.likes_count || 0}</span>
          </div>
          <div className="flex items-center gap-0.5">
            <Button isIconOnly aria-label="Comments" variant="ghost" size="sm" className="hover:text-blue-500">
              <MessageCircle className="size-4" />
            </Button>
            <span>0</span>
          </div>
        </div>
        <ToggleButton isIconOnly aria-label="Bookmark" variant="ghost" size="sm" className="hover:text-blue-500">
          <Bookmark className="size-4" />
        </ToggleButton>
      </div>
    </Card>
  );

  const EventCalendarCard = ({ data }) => {
    const { day, month } = formatDate(data.event_date);
    return (
      <div className="bg-warning/10 rounded-3xl p-3 flex flex-row gap-4 border border-warning/10 min-w-[320px] sm:min-w-[400px]">
        <div className="flex flex-col items-center justify-center min-w-[60px]">
          <span className="text-3xl font-black text-warning leading-none">{day}</span>
          <span className="text-xs font-bold tracking-widest text-warning/80 uppercase mt-1">{month}</span>
        </div>
        <div className="flex-grow">
          <PublicationCard data={data} hideTypeChip />
        </div>
      </div>
    );
  };

  const ManagementEventCard = ({ data }) => {
    const boletosTotales = 200;
    const boletosVendidos = (data.id * 37) % boletosTotales; 
    const isEscasezActiva = anunciosEscasez[data.id];

    return (
      <Card className="w-full bg-white border border-gray-100 shadow-sm rounded-2xl overflow-hidden flex flex-col">
        <div className="relative h-40 w-full cursor-pointer group" onClick={() => handleOpenPost(data)}>
          <img src={data.image_url} alt={data.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          
          {isEscasezActiva && (
            <div className="absolute top-3 left-3 bg-danger text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 animate-pulse shadow-lg">
              <Flame className="size-3.5 fill-current" /> ¡Últimos 3 lugares!
            </div>
          )}
          
          <div className="absolute bottom-3 left-4 right-4">
            <h3 className="text-lg font-bold text-white leading-tight line-clamp-1">{data.title}</h3>
            <p className="text-xs text-gray-300 flex items-center gap-1 mt-1">
              <Clock className="size-3" /> {formatDate(data.event_date).day} {formatDate(data.event_date).month}
            </p>
          </div>
        </div>

        <div className="p-5 flex flex-col gap-4">
          <div>
            <div className="flex justify-between items-center text-sm font-bold text-gray-900 mb-2">
              <span className="flex items-center gap-1.5"><Ticket className="size-4 text-blue-500"/> Ventas</span>
              <span>{boletosVendidos} / {boletosTotales}</span>
            </div>
            
            <div className={`w-full h-1.5 rounded-full overflow-hidden ${isEscasezActiva ? 'bg-red-100' : 'bg-blue-100'}`}>
              <div 
                className={`h-full rounded-full transition-all duration-500 ${isEscasezActiva ? 'bg-red-500' : 'bg-blue-500'}`} 
                style={{ width: `${(boletosVendidos / boletosTotales) * 100}%` }}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100">
            <Button 
              onPress={() => toggleAnuncioEscasez(data.id)}
              color={isEscasezActiva ? "danger" : "default"}
              variant={isEscasezActiva ? "flat" : "bordered"}
              className="w-full font-bold"
              startContent={<Megaphone className="size-4" />}
            >
              {isEscasezActiva ? "Desactivar Anuncio de Escasez" : "Impulsar: Activar 'Pocos Lugares'"}
            </Button>
          </div>
        </div>
      </Card>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FAFB] relative">
      
      {/* NAVBAR */}
      <header className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md shadow-sm px-6 py-4 border-none">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <h1 className="text-2xl font-black text-blue-600 flex-shrink-0 tracking-tight">UrbanDGO</h1>

          <div className="hidden lg:flex flex-1 justify-center">
            <Tabs 
              variant="secondary" 
              className="border-none"
              selectedKey={selectedTab}
              onSelectionChange={setSelectedTab}
            >
              <Tabs.List aria-label="Menu" className="flex flex-row gap-2">
                <Tabs.Tab key="explorar" id="explorar">Explorar</Tabs.Tab>
                <Tabs.Tab key="emprender" id="emprender">Emprender</Tabs.Tab>
                <Tabs.Tab key="eventos" id="eventos">Eventos</Tabs.Tab>
                <Tabs.Tab key="comunidad" id="comunidad">Comunidad</Tabs.Tab>
              </Tabs.List>
            </Tabs>
          </div>

          <div className="flex items-center gap-3">
            <div 
              onClick={onIrAPerfil} 
              className="w-10 h-10 rounded-full overflow-hidden ring-2 ring-blue-500/20 cursor-pointer hover:ring-blue-500 hover:scale-105 transition-all flex-shrink-0 shadow-sm"
            >
               <Avatar className="w-full h-full">
                 <Avatar.Image alt="User" src="/images/Avatar-1.png" className="object-cover w-full h-full" />
                 <Avatar.Fallback>AX</Avatar.Fallback>
               </Avatar>
            </div>
            <Button isIconOnly variant="light" className="rounded-full">
              <Settings className="size-5 text-gray-500" />
            </Button>
          </div>
        </div>
      </header>

      {/* ========================================== */}
      {/* VISTA 1: EXPLORAR (Dashboard Original) */}
      {/* ========================================== */}
      {selectedTab === 'explorar' && (
        <main className="flex-grow max-w-7xl mx-auto w-full px-6 py-10 flex flex-col gap-12 animate-appearance-in">
          <section className="max-w-3xl">
            <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">
              UrbanDGO
            </h2>
            <p className="text-lg text-gray-500">
              Explora lo mejor de nuestra ciudad: eventos imperdibles, emprendimientos locales innovadores y sitios turísticos que te dejarán sin aliento.
            </p>
          </section>

          {/* AGENDA CON VALIDACIÓN DE HOY */}
          <section>
            <div className="flex flex-col mb-6">
              <h2 className="text-sm font-black text-warning uppercase tracking-widest mb-0">Qué hacer este mes</h2>
              <div className="flex items-center gap-2">
                <h3 className="text-2xl font-bold text-gray-900">Agenda de Eventos</h3>
                <Chip size="sm" color="warning" variant="flat" className="font-bold">Este Mes</Chip>
              </div>
            </div>
            
            {eventosMes.length > 0 ? (
              <div className="flex flex-row gap-6 overflow-x-auto pb-6 scrollbar-hide">
                
                {/* 🛠️ TARJETA CONDICIONAL SI NO HAY EVENTOS HOY */}
                {!hasEventToday && (
                  <div className="bg-blue-50/60 rounded-3xl p-6 flex flex-col items-center justify-center border border-blue-100 min-w-[320px] sm:min-w-[400px] text-center shadow-sm">
                    <div className="bg-white p-3 rounded-2xl shadow-sm mb-3">
                      <Clock className="size-7 text-blue-500" />
                    </div>
                    <h3 className="text-lg font-black text-gray-900 mb-1">Hoy tómate un respiro</h3>
                    <p className="text-sm text-gray-500 font-medium px-4">No hay eventos para hoy, pero prepárate para lo que viene en la próxima fecha </p>
                  </div>
                )}

                {/* LISTA NORMAL DE EVENTOS */}
                {eventosMes.map(evento => (
                  <EventCalendarCard key={evento.id} data={evento} />
                ))}
              </div>
            ) : (
               <p className="text-gray-400 text-sm">Cargando eventos desde Supabase...</p>
            )}
          </section>

          {/* FEED GENERAL */}
          <section>
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Explora la ciudad</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {publicaciones.map(post => (
                <PublicationCard key={post.id} data={post} />
              ))}
            </div>
          </section>

          {/* MAPA INTERACTIVO DE DURANGO */}
          <section className="mt-8">
            <div className="flex items-center gap-2 mb-6">
              <h3 className="text-2xl font-bold text-gray-900">Lugares Destacados</h3>
              <Chip size="sm" color="primary" variant="flat" className="font-bold">Cerca de ti</Chip>
            </div>
            
            <div className="relative w-full h-[500px] rounded-[2rem] overflow-hidden bg-gray-200 border border-gray-100 shadow-inner">
              <img 
                src="/images/Mapa-ej.png" 
                alt="Mapa de Durango" 
                className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-multiply"
              />
              {LUGARES_MAPA.map((place) => (
                <div key={place.id} className="absolute" style={{ top: place.top, left: place.left }}>
                  <Popover placement="top">
                    <PopoverTrigger>
                      <button className="relative group">
                        <div className="absolute -inset-2 bg-blue-500 rounded-full opacity-20 animate-ping" />
                        <div className="relative size-6 cursor-pointer rounded-full border-[3px] border-white bg-blue-600 shadow-lg transition-transform group-hover:scale-125 flex items-center justify-center">
                          <div className="size-2 bg-white rounded-full" />
                        </div>
                        <span className="absolute top-8 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded-md text-xs font-bold text-gray-800 shadow-sm whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                          {place.label}
                        </span>
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className="p-0 w-64 overflow-hidden rounded-xl">
                      <div className="relative h-32 w-full">
                        <img src={place.image} alt={place.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="space-y-2 p-4 w-full bg-white">
                        <div>
                          <p className="text-blue-500 pb-0.5 text-[11px] font-bold tracking-wide uppercase">{place.category}</p>
                          <h3 className="text-gray-900 leading-tight font-bold">{place.name}</h3>
                        </div>
                        <div className="flex items-center gap-1 text-sm text-gray-600 mt-1">
                          <Star className="size-3.5 fill-amber-400 text-amber-400" />
                          <span className="font-bold text-gray-900">{place.rating}</span>
                          <span className="text-gray-400">({place.reviews.toLocaleString()})</span>
                        </div>
                        <div className="text-gray-500 flex items-center gap-1.5 text-xs font-medium mt-1">
                          <Clock className="size-3.5" />
                          <span>{place.hours}</span>
                        </div>
                        <div className="flex gap-2 pt-3 w-full">
                          <Button size="sm" color="primary" className="flex-1 font-bold">
                            <Navigation className="size-3.5 mr-1" /> Cómo llegar
                          </Button>
                          <Button isIconOnly size="sm" variant="bordered" className="border-gray-200">
                            <ExternalLink className="size-3.5 text-gray-500" />
                          </Button>
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>
              ))}
            </div>
          </section>
        </main>
      )}

      {/* ========================================== */}
      {/* VISTA 2: EMPRENDER (Gestión B2B) */}
      {/* ========================================== */}
      {selectedTab === 'emprender' && (
        <main className="flex-grow max-w-7xl mx-auto w-full px-6 py-10 flex flex-col gap-10 animate-appearance-in">
          
          <div className="mb-2">
            <h2 className="text-3xl font-black text-gray-900 mb-2">Panel de Creador</h2>
            <p className="text-gray-500">Gestiona tus eventos, revisa ventas y publica nuevos emprendimientos.</p>
          </div>

          <section className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
            <div className="flex justify-between items-end mb-6">
              <div>
                <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <Ticket className="size-6 text-warning" /> Gestión de Eventos
                </h3>
                <p className="text-sm text-gray-500 mt-1">Revisa tus ventas y aplica estrategias de marketing.</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {eventosMes.length > 0 ? (
                eventosMes.map(evento => (
                  <ManagementEventCard key={evento.id} data={evento} />
                ))
              ) : (
                <p className="text-gray-400 text-sm">No tienes eventos activos.</p>
              )}
            </div>
          </section>

          <section className="mt-4">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Tus otros lugares y emprendimientos</h3>
            
            <div className="flex flex-col gap-10">
              {/* Sección Emprendimientos */}
              <div>
                <h4 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Circle className="size-4 fill-success text-success" /> Emprendimientos
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {publicaciones.filter(p => p.type === 'emprendimiento').map(post => (
                    <PublicationCard key={post.id} data={post} />
                  ))}
                  {publicaciones.filter(p => p.type === 'emprendimiento').length === 0 && (
                    <p className="text-gray-400 text-sm italic">No tienes emprendimientos registrados.</p>
                  )}
                </div>
              </div>
              
              {/* Sección Sitios Turísticos */}
              <div className="pt-8 border-t border-gray-100">
                <h4 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Circle className="size-4 fill-primary text-primary" /> Sitios Turísticos
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {publicaciones.filter(p => p.type === 'turismo').map(post => (
                    <PublicationCard key={post.id} data={post} />
                  ))}
                  {publicaciones.filter(p => p.type === 'turismo').length === 0 && (
                    <p className="text-gray-400 text-sm italic">No tienes sitios turísticos registrados.</p>
                  )}
                </div>
              </div>

            </div>
          </section>
        </main>
      )}

      {/* ========================================== */}
      {/* VISTA 3: EVENTOS (Filtrado y Ordenamiento) */}
      {/* ========================================== */}
      {selectedTab === 'eventos' && (
        <main className="flex-grow max-w-7xl mx-auto w-full px-6 py-10 flex flex-col gap-8 animate-appearance-in">
          
          <div>
            <h2 className="text-4xl font-extrabold text-gray-900 mb-2">Todos los Eventos</h2>
            <p className="text-lg text-gray-500">Descubre qué está pasando en la ciudad hoy, mañana o el fin de semana.</p>
          </div>

          {/* BARRA DE FILTROS BLINDADA (SIN HERO-UI TAGGROUP) */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <Filter className="size-4 text-gray-400" />
                <h4 className="text-sm font-bold text-gray-900">Filtrar por etiquetas</h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {availableTags.map(tag => (
                  <button
                    key={tag}
                    onClick={() => toggleEventTag(tag)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${selectedEventTags.includes(tag) ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="min-w-[200px]">
              <div className="flex items-center gap-2 mb-3">
                <ArrowUpDown className="size-4 text-gray-400" />
                <h4 className="text-sm font-bold text-gray-900">Ordenar por fecha</h4>
              </div>
              <select 
                value={sortEventos}
                onChange={(e) => setSortEventos(e.target.value)}
                className="w-full h-10 bg-gray-50 border border-gray-200 rounded-lg px-4 text-sm font-semibold text-gray-700 outline-none focus:border-blue-500 cursor-pointer transition-colors"
              >
                <option value="proximos">Más próximos primero</option>
                <option value="lejanos">Más lejanos primero</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
             {filteredEventosTab.length > 0 ? (
               filteredEventosTab.map(evento => (
                 <EventCalendarCard key={evento.id} data={evento} />
               ))
             ) : (
               <div className="col-span-full py-12 text-center">
                  <p className="text-gray-400 text-lg font-medium">No hay eventos que coincidan con estos filtros.</p>
                  <Button variant="light" color="primary" className="mt-4 font-bold" onPress={() => setSelectedEventTags([])}>
                    Limpiar filtros
                  </Button>
               </div>
             )}
          </div>
        </main>
      )}

      {/* ========================================== */}
      {/* VISTA 4: COMUNIDAD (Directorio Completo con Filtro de Categoría) */}
      {/* ========================================== */}
      {selectedTab === 'comunidad' && (
        <main className="flex-grow max-w-7xl mx-auto w-full px-6 py-10 flex flex-col gap-8 animate-appearance-in">
          
          <div>
            <h2 className="text-4xl font-extrabold text-gray-900 mb-2">Comunidad UrbanDGO</h2>
            <p className="text-lg text-gray-500">Explora todos los lugares, emprendimientos y negocios de la plataforma.</p>
          </div>

          {/* BARRA DE FILTROS BLINDADA */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col lg:flex-row justify-between gap-6">
            
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <Filter className="size-4 text-gray-400" />
                <h4 className="text-sm font-bold text-gray-900">Etiquetas</h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {availableTags.map(tag => (
                  <button
                    key={tag}
                    onClick={() => toggleComunidadTag(tag)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${selectedComunidadTags.includes(tag) ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 min-w-[400px]">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-3">
                  <Circle className="size-4 text-gray-400" />
                  <h4 className="text-sm font-bold text-gray-900">Tipo de lugar</h4>
                </div>
                <select 
                  value={filterCategoriaComunidad}
                  onChange={(e) => setFilterCategoriaComunidad(e.target.value)}
                  className="w-full h-10 bg-gray-50 border border-gray-200 rounded-lg px-4 text-sm font-semibold text-gray-700 outline-none focus:border-blue-500 cursor-pointer transition-colors"
                >
                  <option value="todos">Todas las categorías</option>
                  <option value="emprendimiento">Emprendimientos</option>
                  <option value="turismo">Turismo</option>
                  <option value="evento">Eventos</option>
                </select>
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2 mb-3">
                  <ArrowUpDown className="size-4 text-gray-400" />
                  <h4 className="text-sm font-bold text-gray-900">Ordenar por</h4>
                </div>
                <select 
                  value={sortComunidad}
                  onChange={(e) => setSortComunidad(e.target.value)}
                  className="w-full h-10 bg-gray-50 border border-gray-200 rounded-lg px-4 text-sm font-semibold text-gray-700 outline-none focus:border-blue-500 cursor-pointer transition-colors"
                >
                  <option value="recientes">Más recientes</option>
                  <option value="antiguos">Más antiguos</option>
                </select>
              </div>
            </div>
            
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
             {filteredComunidadTab.length > 0 ? (
               filteredComunidadTab.map(post => (
                 <PublicationCard key={post.id} data={post} />
               ))
             ) : (
               <div className="col-span-full py-12 text-center">
                  <p className="text-gray-400 text-lg font-medium">No encontramos publicaciones con estos filtros.</p>
                  <div className="flex justify-center gap-4 mt-4">
                    <Button variant="light" color="primary" className="font-bold" onPress={() => setSelectedComunidadTags([])}>
                      Limpiar etiquetas
                    </Button>
                    <Button variant="light" color="primary" className="font-bold" onPress={() => setFilterCategoriaComunidad("todos")}>
                      Mostrar todo
                    </Button>
                  </div>
               </div>
             )}
          </div>
        </main>
      )}


      {/* FOOTER */}
      <footer className="w-full bg-blue-50/50 border-t border-blue-100 mt-auto">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-center md:text-left">
            <h4 className="text-lg font-bold text-blue-600 mb-1">UrbanDGO</h4>
            <p className="text-sm text-gray-500">© 2026 UrbanDGO. Impulsando el turismo y talento local.</p>
          </div>
          <div className="flex gap-6 text-sm font-semibold text-gray-500">
            <a href="#" className="hover:text-blue-600 transition-colors">Sobre nosotros</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Privacidad</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Términos</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Contacto</a>
          </div>
        </div>
      </footer>

      {/* BOTÓN FLOTANTE "+" (A LA DERECHA) */}
      <div className="fixed bottom-8 right-8 z-[90]">
        <Button 
          onPress={onIrACrear}  
          isIconOnly
          variant="solid" 
          className="bg-blue-500 text-white w-14 h-14 rounded-full shadow-2xl hover:scale-110 transition-transform flex items-center justify-center"
          aria-label="Publicar"
        >
          <Plus className="size-7 stroke-[3px]" />
        </Button>
      </div>

      {/* MODAL ESTILO PINTEREST CON CÓDIGO QR Y ANUNCIO FALSO (INTACTO) */}
      {isModalOpen && postSeleccionado && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 sm:p-6 transition-opacity"
          onClick={handleClosePost} 
        >
          <div 
            className="bg-white w-full max-w-5xl max-h-[90vh] rounded-[2rem] shadow-2xl overflow-hidden flex flex-col md:flex-row relative"
            onClick={(e) => e.stopPropagation()} 
          >
            <div className="w-full md:w-1/2 bg-gray-100 min-h-[300px] md:min-h-full relative">
              <img src={postSeleccionado.image_url} className="w-full h-full object-cover absolute inset-0" alt="Post" />
              
              {/* Reflejo del anuncio falso en el modal si está activo */}
              {anunciosEscasez[postSeleccionado.id] && (
                <div className="absolute top-4 left-4 bg-danger text-white px-4 py-2 rounded-full font-bold text-sm shadow-xl flex items-center gap-2 animate-bounce">
                  <Flame className="size-4 fill-current" /> ¡Solo quedan 3 lugares!
                </div>
              )}
            </div>
            
            <div className="w-full md:w-1/2 p-8 md:p-10 flex flex-col overflow-y-auto relative">
              <div className="absolute top-4 right-4 z-10">
                <CloseButton onPress={handleClosePost} className="bg-gray-100/50 hover:bg-gray-200" />
              </div>

              <Chip size="sm" color={getTypeColor(postSeleccionado.type)} variant="flat" className="font-bold mb-4 w-max">
                <div className="flex items-center gap-1.5">
                  <Circle className="size-2.5 fill-current" />
                  <span className="capitalize">{postSeleccionado.type}</span>
                </div>
              </Chip>
              
              <h2 className="text-3xl font-black text-gray-900 mb-2 leading-tight pr-6">
                {postSeleccionado.title}
              </h2>
              
              <div className="flex items-center text-gray-500 text-sm mb-6 pb-6 border-b border-gray-100">
                <MapPin className="size-4 mr-1 text-gray-400" />
                {postSeleccionado.location}
                {postSeleccionado.event_date && (
                  <span className="ml-4 flex items-center gap-1 text-warning font-semibold">
                      • {formatDate(postSeleccionado.event_date).day} {formatDate(postSeleccionado.event_date).month}
                  </span>
                )}
              </div>

              <div className="text-gray-600 text-sm leading-relaxed mb-6 flex-grow whitespace-pre-wrap">
                {postSeleccionado.description}
              </div>

              {postSeleccionado.type === 'evento' && (
                <div className="mb-6 p-6 bg-blue-50/50 rounded-2xl border-2 border-dashed border-blue-200 flex flex-col items-center justify-center">
                  <QRCodeSVG value={`DGO-PASS-${postSeleccionado.id}`} size={120} />
                  <p className="mt-3 text-sm font-black uppercase text-blue-600 tracking-widest">Tu Pase Digital</p>
                  <p className="text-xs text-gray-500">Escanea en la entrada del evento</p>
                </div>
              )}

              <div className="flex items-center gap-3 mt-auto mb-6 pt-6 border-t border-gray-100">
                <Avatar className="w-10 h-10">
                  <Avatar.Image src={`/images/Avatar-${(postSeleccionado.id % 3) + 1}.png`} />
                  <Avatar.Fallback>US</Avatar.Fallback>
                </Avatar>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-gray-900">Usuario Local</span>
                  <span className="text-xs text-gray-500 capitalize">Creador de la publicación</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Button isIconOnly variant="light" aria-label="Like" className="text-gray-500 hover:text-danger">
                    <Heart className="size-5" />
                  </Button>
                  <Button isIconOnly variant="light" aria-label="Comment" className="text-gray-500 hover:text-blue-500">
                    <MessageCircle className="size-5" />
                  </Button>
                  <Button isIconOnly variant="light" aria-label="Share" className="text-gray-500 hover:text-green-500">
                    <Share2 className="size-5" />
                  </Button>
                </div>
                <Button 
                  variant="solid" 
                  className="font-bold bg-blue-500 text-white rounded-xl shadow-md px-6"
                  startContent={postSeleccionado.type !== 'evento' && <Bookmark className="size-4" />}
                >
                  {postSeleccionado.type === 'evento' ? 'Obtener Pase' : 'Guardar'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}