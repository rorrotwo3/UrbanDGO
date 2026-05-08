import { useState } from "react";
import { Avatar, Button, Card, Tabs, Chip, Table } from "@heroui/react";
import { TrendingUp, Ticket, DollarSign, Eye, Settings, Share2, MapPin, QrCode, Zap, Circle, Heart, MessageCircle, Bookmark, X, ChevronRight, MousePointerClick, Smartphone, Globe, ScanLine, Music, Camera, Loader2 } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// ==========================================
// 📊 DATOS SIMULADOS
// ==========================================
const metrics = {
  totalViews: { value: 15230, trend: "+12% este mes" },
  ticketsSold: { value: 265, goal: 300 }, 
  earnings: { value: 21000, currency: "MXN" }
};

const globalViewHistory = [
  { day: 'Lun', vistas: 1200 }, { day: 'Mar', vistas: 2100 }, { day: 'Mie', vistas: 1800 }, 
  { day: 'Jue', vistas: 2400 }, { day: 'Vie', vistas: 3200 }, { day: 'Sab', vistas: 4500 }, { day: 'Dom', vistas: 3800 }
];

const trafficSources = [
  { id: 1, name: 'Explorar en App', icon: Smartphone, percentage: 65, color: 'bg-blue-500', bgTrack: 'bg-blue-100' },
  { id: 2, name: 'Búsqueda Directa', icon: Globe, percentage: 20, color: 'bg-purple-500', bgTrack: 'bg-purple-100' },
  { id: 3, name: 'Redes Sociales', icon: MousePointerClick, percentage: 15, color: 'bg-pink-500', bgTrack: 'bg-pink-100' },
];

const ownPostsrendimiento = [
  { id: 1, title: 'Cata de Café de Especialidad', image: '/images/cafe-1.png', location: 'Zona Centro, Durango', views: 4520, likes: 120, comments: 15, viewHistory: [{day: 'Lun', vistas: 400}, {day: 'Mar', vistas: 600}, {day: 'Mie', vistas: 500}, {day: 'Jue', vistas: 700}, {day: 'Vie', vistas: 900}, {day: 'Sab', vistas: 1100}, {day: 'Dom', vistas: 320}] },
  { id: 2, title: 'Taller de Cerámica Local', image: '/images/cafe-2.png', location: 'Barrio de Analco', views: 3100, likes: 95, comments: 8, viewHistory: [{day: 'Lun', vistas: 200}, {day: 'Mar', vistas: 300}, {day: 'Mie', vistas: 400}, {day: 'Jue', vistas: 450}, {day: 'Vie', vistas: 600}, {day: 'Sab', vistas: 750}, {day: 'Dom', vistas: 400}] },
];

const ownEventsRendimiento = [
  { id: 104, title: 'Noche de Jazz & Espresso', date: '2026-05-15', sold: 45, total: 50, earnings: 6750, status: 'Active' },
  { id: 105, title: 'Viernes de Acústico Local', date: '2026-05-22', sold: 30, total: 40, earnings: 4500, status: 'Active' },
  { id: 102, title: 'Noche de Leyendas Panteón', date: '2026-05-18', sold: 180, total: 200, earnings: 6750, status: 'Active' },
  { id: 103, title: 'Taller Cerámica Fin de Semana', date: '2026-05-24', sold: 10, total: 10, earnings: 3000, status: 'Sold Out' },
];

// ==========================================
// 🎨 COMPONENTE: Perfil Empresario (B2B)
// ==========================================
export default function BusinessProfile({ onClose }) {
  const [selectedTab, setSelectedTab] = useState("posts");
  const [selectedPost, setSelectedPost] = useState(null);
  
  // Estados para modales
  const [isModalOpen, setIsModalOpen] = useState(false); 
  const [isTicketsModalOpen, setIsTicketsModalOpen] = useState(false); 
  const [isTotalViewsModalOpen, setIsTotalViewsModalOpen] = useState(false); 
  
  // Estados de Escáner (Simulación)
  const [isScannerModalOpen, setIsScannerModalOpen] = useState(false);
  const [scannerStep, setScannerStep] = useState(0); // 0: Cámara, 1: Procesando, 2: Boleto

  const getProgressStyles = (sold, total) => {
    const percentage = (sold / total) * 100;
    if (percentage >= 100) return { bgTrack: "bg-red-100", bgFill: "bg-red-500", text: "text-red-600" }; 
    if (percentage > 85) return { bgTrack: "bg-orange-100", bgFill: "bg-orange-500", text: "text-orange-600" }; 
    return { bgTrack: "bg-green-100", bgFill: "bg-green-500", text: "text-green-600" }; 
  };

  const getStatusText = (sold, total) => {
    const remaining = total - sold;
    if (remaining === 0) return "¡Agotado!";
    if (remaining <= 10) return "¡Últimos lugares!";
    return "Lugares disponibles";
  };

  const handleOpenScanner = () => {
    setScannerStep(0);
    setIsScannerModalOpen(true);
  };

  const handleSimulateScan = () => {
    setScannerStep(1); // Paso intermedio "Procesando"
    setTimeout(() => {
      setScannerStep(2); // Mostrar boleto
    }, 800);
  };

  const handleViewPostGraph = (post) => {
    setSelectedPost(post);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-gray-900 flex flex-col relative pb-20">
      
      {/* BOTÓN FLOTANTE: ESCANEAR QR */}
      <div className="fixed bottom-8 right-8 z-[90]">
        <Button 
          onPress={handleOpenScanner}
          isIconOnly
          variant="solid" 
          className="bg-blue-600 text-white w-16 h-16 rounded-full shadow-[0_8px_30px_rgb(37,99,235,0.4)] hover:scale-110 transition-transform flex items-center justify-center border-4 border-white"
        >
          <ScanLine className="size-8 stroke-[2px]" />
        </Button>
      </div>

      {/* NAVBAR */}
      <header className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md shadow-sm px-6 py-4 border-none">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <h1 
            onClick={() => { if (onClose) onClose(); else window.location.href = "/"; }}
            className="text-2xl font-black text-blue-600 flex-shrink-0 tracking-tight cursor-pointer hover:opacity-80 transition-opacity"
          >
            UrbanDGO
          </h1>

          <div className="hidden lg:flex flex-1 justify-center opacity-50 pointer-events-none">
            <Tabs variant="secondary" className="border-none" selectedKey="">
              <Tabs.List className="flex flex-row gap-2">
                <Tabs.Tab key="explorar">Explorar</Tabs.Tab>
                <Tabs.Tab key="emprender">Emprender</Tabs.Tab>
                <Tabs.Tab key="eventos">Eventos</Tabs.Tab>
              </Tabs.List>
            </Tabs>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full overflow-hidden ring-2 ring-blue-500/20 flex-shrink-0 shadow-sm cursor-pointer">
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

      {/* CABECERA DEL PERFIL */}
      <div className="bg-white border-b border-gray-100">
        <div className="relative h-48 bg-gray-200 flex items-center justify-center">
          <img src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=1600" alt="Banner" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30" />
        </div>
        
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col md:flex-row items-center gap-6 relative">
          <div className="relative -mt-20 md:-mt-16 flex-shrink-0">
            <Avatar size="lg" className="w-28 h-28 md:w-32 md:h-32 text-3xl ring-4 ring-white shadow-xl bg-white">
              <Avatar.Image src="/images/Avatar_CafeAlacran.png" alt="Logo" className="object-cover" />
              <Avatar.Fallback>CA</Avatar.Fallback>
            </Avatar>
          </div>
          <div className="flex-grow text-center md:text-left mt-[-30px] md:mt-0">
            <h1 className="text-3xl font-black tracking-tight text-gray-900 mb-1">ASTRO Café</h1>
            <div className="flex items-center gap-2 justify-center md:justify-start">
              <Chip size="sm" color="success" variant="flat" className="font-bold">Restaurante/Café</Chip>
              <span className="text-xs text-gray-400">@astrocafe</span>
            </div>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <Button size="sm" variant="bordered" startContent={<Settings className="size-4" />} className="font-semibold border-gray-200">
              Editar Perfil
            </Button>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-6 py-10 flex flex-col gap-10 flex-grow w-full">
        {/* KPIs */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card 
            isPressable
            onClick={() => setIsTotalViewsModalOpen(true)}
            className="p-6 bg-white border-none shadow-sm flex flex-col gap-1 rounded-2xl relative cursor-pointer hover:shadow-md hover:-translate-y-1 transition-all group"
          >
            <div className="flex justify-between items-start">
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Vistas Totales</p>
              <ChevronRight className="size-5 text-gray-300 group-hover:text-blue-500 transition-colors" />
            </div>
            <h3 className="text-4xl font-black text-gray-950">{metrics.totalViews.value.toLocaleString()}</h3>
            <div className="flex items-center justify-between mt-1">
              <span className="text-xs text-success font-bold flex items-center gap-1">
                <TrendingUp className="size-3" /> {metrics.totalViews.trend}
              </span>
            </div>
          </Card>
          
          <Card 
            isPressable
            onClick={() => setIsTicketsModalOpen(true)}
            className="p-6 bg-white border-none shadow-sm flex flex-col gap-1 rounded-2xl relative cursor-pointer hover:shadow-md hover:-translate-y-1 transition-all group"
          >
            <div className="flex justify-between items-start">
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Boletos Vendidos</p>
              <ChevronRight className="size-5 text-gray-300 group-hover:text-blue-500 transition-colors" />
            </div>
            <h3 className="text-4xl font-black text-gray-950">{metrics.ticketsSold.value.toLocaleString()}</h3>
          </Card>
          
          <Card className="p-6 bg-white border-none shadow-sm flex flex-col gap-1 rounded-2xl relative">
            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Ingresos Generados</p>
            <h3 className="text-4xl font-black text-gray-950">${metrics.earnings.value.toLocaleString()}</h3>
          </Card>
        </section>

        {/* TABS Y CONTENIDO */}
        <section>
          <Tabs selectedKey={selectedTab} onSelectionChange={setSelectedTab} variant="underlined" color="primary" className="w-full border-b border-gray-100">
            <Tabs.List>
              <Tabs.Tab key="posts" title="Mis Publicaciones" />
              <Tabs.Tab key="events" title="Rendimiento de Eventos" />
            </Tabs.List>
          </Tabs>

          {selectedTab === 'posts' && (
            <div className="py-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-appearance-in">
              {ownPostsrendimiento.map((post) => (
                <Card key={post.id} className="w-full bg-white border-none shadow-sm hover:shadow-lg transition-all rounded-2xl overflow-hidden flex flex-col">
                  <div className="relative h-48 w-full bg-gray-100">
                    <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-4 flex flex-col flex-grow gap-1.5">
                    <h3 className="text-lg font-bold text-gray-900 leading-tight">{post.title}</h3>
                    <div className="flex items-center text-gray-400 text-xs mt-1">
                      <MapPin className="size-3.5 mr-1 flex-shrink-0" /> {post.location}
                    </div>
                  </div>
                  <div className="px-4 pb-4 pt-2 flex justify-between items-center border-t border-gray-50">
                    <div className="flex items-center gap-3 text-gray-400 text-xs">
                      <div className="flex items-center gap-1 text-danger"><Heart className="size-4" />{post.likes}</div>
                      <button onClick={() => handleViewPostGraph(post)} className="flex items-center gap-1.5 font-bold bg-blue-50 hover:bg-blue-100 p-1.5 rounded-md text-blue-700 transition-colors">
                         <Eye className="size-4" /> {post.views.toLocaleString()} vistas
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {selectedTab === 'events' && (
            <div className="py-8 animate-appearance-in">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-6">
                  <h4 className="text-xl font-bold text-gray-900">Ventas de QRs</h4>
                  <Button onPress={handleOpenScanner} size="sm" color="primary" className="font-semibold rounded-md" startContent={<ScanLine className="size-4" />}>
                    Escanear Entrada
                  </Button>
                </div>
                <Table>
                  <Table.ResizableContainer>
                    <Table.Content aria-label="Rendimiento de eventos" className="min-w-[700px]">
                      <Table.Header>
                        <Table.Column isRowHeader defaultWidth="2fr" id="evento" minWidth={200}>Evento <Table.ColumnResizer /></Table.Column>
                        <Table.Column defaultWidth="1fr" id="fecha" minWidth={120}>Fecha <Table.ColumnResizer /></Table.Column>
                        <Table.Column defaultWidth="2fr" id="progreso" minWidth={200}>Ventas <Table.ColumnResizer /></Table.Column>
                        <Table.Column defaultWidth="1fr" id="status" minWidth={100}>Estado <Table.ColumnResizer /></Table.Column>
                        <Table.Column defaultWidth="1fr" id="ganancias" minWidth={150}>Ingresos</Table.Column>
                      </Table.Header>
                      <Table.Body>
                        {ownEventsRendimiento.map((event) => {
                          const progressStyles = getProgressStyles(event.sold, event.total);
                          return (
                            <Table.Row key={event.id}>
                              <Table.Cell className="font-bold text-gray-900">{event.title}</Table.Cell>
                              <Table.Cell className="text-gray-500">{event.date}</Table.Cell>
                              <Table.Cell>
                                <div className="w-full flex flex-col gap-1 pr-4">
                                  <div className={`w-full h-1.5 rounded-full overflow-hidden ${progressStyles.bgTrack}`}>
                                    <div className={`h-full rounded-full transition-all duration-500 ${progressStyles.bgFill}`} style={{ width: `${(event.sold / event.total) * 100}%` }} />
                                  </div>
                                  <div className="flex justify-between items-center mt-1 text-[11px] font-medium text-gray-500">
                                    <span>{event.sold} / {event.total}</span>
                                    <span className={`font-bold ${progressStyles.text}`}>{getStatusText(event.sold, event.total)}</span>
                                  </div>
                                </div>
                              </Table.Cell>
                              <Table.Cell>
                                <Chip color={event.status === 'Sold Out' ? 'danger' : 'success'} size="sm" variant="soft">{event.status === 'Sold Out' ? 'Agotado' : 'Activo'}</Chip>
                              </Table.Cell>
                              <Table.Cell className="font-black text-success tabular-nums">${event.earnings.toLocaleString()}</Table.Cell>
                            </Table.Row>
                          )
                        })}
                      </Table.Body>
                    </Table.Content>
                  </Table.ResizableContainer>
                </Table>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* ========================================== */}
      {/* MODAL ESCÁNER INTEGRADO (Cámara -> Procesando -> Boleto) */}
      {/* ========================================== */}
      {isScannerModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-xl p-4 animate-appearance-in">
          
          {/* BOTÓN CERRAR GLOBAL */}
          <button 
            onClick={() => setIsScannerModalOpen(false)} 
            className="absolute top-6 right-6 z-[250] p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all"
          >
            <X className="size-6" />
          </button>

          {/* PASO 0: CÁMARA SIMULADA */}
          {scannerStep === 0 && (
            <div 
              onClick={handleSimulateScan}
              className="relative w-full max-w-sm aspect-[9/16] bg-gray-900 rounded-[3rem] overflow-hidden border-4 border-white/20 cursor-pointer group"
            >
              {/* Visor de Cámara */}
              <div className="absolute inset-0 flex items-center justify-center">
                 <div className="w-64 h-64 border-2 border-dashed border-white/40 rounded-3xl relative">
                    {/* Esquinas de enfoque */}
                    <div className="absolute -top-1 -left-1 w-8 h-8 border-t-4 border-l-4 border-blue-500 rounded-tl-xl" />
                    <div className="absolute -top-1 -right-1 w-8 h-8 border-t-4 border-r-4 border-blue-500 rounded-tr-xl" />
                    <div className="absolute -bottom-1 -left-1 w-8 h-8 border-b-4 border-l-4 border-blue-500 rounded-bl-xl" />
                    <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-4 border-r-4 border-blue-500 rounded-br-xl" />
                    
                    {/* Línea Laser Animada */}
                    <div className="absolute left-2 right-2 h-0.5 bg-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.8)] animate-scan-line" />
                 </div>
              </div>

              {/* Textos de Interfaz de Cámara */}
              <div className="absolute bottom-12 left-0 right-0 text-center text-white px-6">
                 <p className="text-lg font-bold mb-2">Escaneando...</p>
                 <p className="text-sm text-gray-400">Centra el código QR dentro del recuadro para validar la entrada</p>
                 <div className="mt-8 flex justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="px-4 py-2 bg-blue-600 rounded-full text-xs font-bold animate-pulse">CLIC PARA SIMULAR LECTURA</div>
                 </div>
              </div>
            </div>
          )}

          {/* PASO 1: PROCESANDO */}
          {scannerStep === 1 && (
            <div className="flex flex-col items-center text-white gap-4">
               <Loader2 className="size-16 text-blue-500 animate-spin" />
               <p className="text-xl font-bold tracking-widest uppercase">Validando entrada...</p>
            </div>
          )}

          {/* PASO 2: EL BOLETO (ESTILO CINÉPOLIS) */}
          {scannerStep === 2 && (
            <div className="w-full max-w-sm bg-[#0b1e42] rounded-[2.5rem] shadow-2xl overflow-hidden relative flex flex-col animate-appearance-in">
              <div className="px-8 pt-8 pb-4 border-b border-white/10">
                <div className="flex items-center gap-3 text-white mb-6">
                  <div className="bg-white text-[#0b1e42] p-1.5 rounded-full">
                    <Music className="size-5" />
                  </div>
                  <h2 className="text-xl font-bold tracking-tight">Café Central Durango</h2>
                </div>
                <h1 className="text-4xl font-black text-white leading-tight">Noche de Jazz</h1>
                <h1 className="text-4xl font-black text-white leading-tight">& Espresso</h1>
              </div>

              <div className="px-8 py-6 flex flex-col gap-6 text-white border-b border-white/10">
                <div className="grid grid-cols-2 gap-4">
                  <div><p className="text-xs text-blue-200 mb-1">Fecha</p><p className="text-lg font-medium">15 may 2026</p></div>
                  <div className="text-right"><p className="text-xs text-blue-200 mb-1">Hora</p><p className="text-lg font-medium">8:00 p.m.</p></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><p className="text-xs text-blue-200 mb-1">Mesa</p><p className="text-lg font-medium">Mesa 4</p></div>
                  <div className="text-right"><p className="text-xs text-blue-200 mb-1">Asientos</p><p className="text-lg font-medium">A1, A2</p></div>
                </div>
              </div>

              <div className="px-8 py-8 flex flex-col items-center justify-center bg-[#0b1e42]">
                <div className="bg-white p-4 rounded-2xl w-48 h-48 shadow-inner flex items-center justify-center mb-4">
                  <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=Validado_Jazz_Axell" alt="QR" className="w-full h-full" />
                </div>
                <p className="text-white text-xl tracking-[0.3em] font-mono font-bold">WJRM8ZG</p>
                <div className="mt-6 w-full py-4 bg-success/20 text-success-300 border border-success/30 rounded-2xl flex items-center justify-center gap-3">
                   <div className="size-2 rounded-full bg-success animate-ping" />
                   <span className="font-bold uppercase tracking-widest">Entrada Validada</span>
                </div>
              </div>

              <div className="h-32 w-full mt-auto">
                <img src="/images/cafe-1.png" alt="Poster" className="w-full h-full object-cover opacity-80" />
              </div>
            </div>
          )}
        </div>
      )}

      {/* --- OTROS MODALES EXISTENTES --- */}
      {isModalOpen && selectedPost && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-appearance-in">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col border border-gray-100">
            <div className="p-6 pb-4 flex justify-between items-start border-b border-gray-50">
              <div>
                <h3 className="text-lg font-bold text-gray-900">{selectedPost.title} - Rendimiento</h3>
                <div className="flex items-center gap-6 mt-3">
                  <div className="flex flex-col">
                    <span className="text-3xl font-black text-gray-950 tabular-nums">{selectedPost.views.toLocaleString()}</span>
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-1">Total Vistas</span>
                  </div>
                </div>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 bg-gray-50 rounded-full hover:bg-gray-100 transition-colors">
                <X className="size-5 text-gray-500" />
              </button>
            </div>
            <div className="p-6 h-72 w-full bg-white">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={selectedPost.viewHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b', fontWeight: 'bold'}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                      <Tooltip contentStyle={{backgroundColor: '#ffffff', border: 'none', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)'}} />
                      <Line type="monotone" dataKey="vistas" stroke="#3b82f6" strokeWidth={4} dot={{ r: 5, fill: '#ffffff', stroke: '#3b82f6', strokeWidth: 2 }} activeDot={{ r: 7 }} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {isTicketsModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-appearance-in">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col border border-gray-100 max-h-[85vh]">
            <div className="p-6 pb-4 flex justify-between items-start border-b border-gray-50">
              <div><h3 className="text-xl font-black text-gray-900">Detalle de Ventas</h3><p className="text-sm text-gray-500 mt-1">Desglose de boletos vendidos por cada evento.</p></div>
              <button onClick={() => setIsTicketsModalOpen(false)} className="p-2 bg-gray-50 rounded-full hover:bg-gray-100 transition-colors"><X className="size-5 text-gray-500" /></button>
            </div>
            <div className="p-6 overflow-y-auto">
              <div className="flex flex-col gap-4">
                {ownEventsRendimiento.map(event => {
                  const styles = getProgressStyles(event.sold, event.total);
                  const status = getStatusText(event.sold, event.total);
                  return (
                    <div key={event.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-5 border border-gray-100 rounded-2xl bg-gray-50/50 gap-4 hover:border-blue-200 transition-colors">
                      <div className="flex-1"><div className="flex items-center gap-2 mb-1"><Ticket className="size-4 text-blue-500" /><h4 className="font-bold text-gray-900 text-lg">{event.title}</h4></div><p className="text-xs text-gray-500 ml-6">{event.date}</p></div>
                      <div className="flex items-center gap-6 sm:gap-8 ml-6 sm:ml-0">
                        <div className="text-left sm:text-right"><p className="font-black text-gray-900 text-lg tabular-nums">{event.sold} <span className="text-sm font-semibold text-gray-400">/ {event.total}</span></p><p className={`text-xs font-bold mt-0.5 ${styles.text}`}>{status}</p></div>
                        <div className="text-right min-w-[80px] border-l border-gray-200 pl-6 sm:pl-8"><p className="font-black text-success text-xl tabular-nums">${event.earnings.toLocaleString()}</p><p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-0.5">Ingreso</p></div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
            <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end"><Button color="primary" onPress={() => setIsTicketsModalOpen(false)} className="font-bold rounded-xl">Cerrar resumen</Button></div>
          </div>
        </div>
      )}

      {isTotalViewsModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-appearance-in">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col border border-gray-100 max-h-[90vh]">
            <div className="p-6 pb-4 flex justify-between items-start border-b border-gray-50">
              <div><h3 className="text-xl font-black text-gray-900 flex items-center gap-2"><Eye className="size-6 text-blue-500" /> Analíticas de Tráfico</h3><p className="text-sm text-gray-500 mt-1">Resumen del rendimiento de todas tus publicaciones.</p></div>
              <button onClick={() => setIsTotalViewsModalOpen(false)} className="p-2 bg-gray-50 rounded-full hover:bg-gray-100 transition-colors"><X className="size-5 text-gray-500" /></button>
            </div>
            <div className="overflow-y-auto">
              <div className="p-6 border-b border-gray-50">
                <div className="flex items-center gap-6 mb-6">
                  <div className="flex flex-col"><span className="text-4xl font-black text-gray-950 tabular-nums">{metrics.totalViews.value.toLocaleString()}</span><span className="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-1">Impresiones Totales</span></div>
                  <div className="flex flex-col"><span className="text-lg font-bold text-success flex items-center gap-1"><TrendingUp className="size-5"/> {metrics.totalViews.trend}</span><span className="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-1">Crecimiento Mensual</span></div>
                </div>
                <div className="h-64 w-full"><ResponsiveContainer width="100%" height="100%"><LineChart data={globalViewHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b', fontWeight: 'bold'}} /><YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} /><Tooltip contentStyle={{backgroundColor: '#ffffff', border: 'none', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)'}} /><Line type="monotone" dataKey="vistas" stroke="#3b82f6" strokeWidth={4} dot={{ r: 5, fill: '#ffffff', stroke: '#3b82f6', strokeWidth: 2 }} activeDot={{ r: 7, fill: '#3b82f6', stroke: '#ffffff', strokeWidth: 2 }} /></LineChart></ResponsiveContainer></div>
              </div>
              <div className="p-6 bg-gray-50/50">
                <h4 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-4">Fuentes de Tráfico</h4>
                <div className="flex flex-col gap-5">
                  {trafficSources.map(source => {
                    const Icon = source.icon;
                    return (
                      <div key={source.id} className="flex items-center gap-4"><div className={`p-3 rounded-xl ${source.bgTrack} ${source.color.replace('bg-', 'text-')}`}><Icon className="size-5" /></div><div className="flex-1"><div className="flex justify-between items-center mb-1"><span className="font-bold text-gray-900">{source.name}</span><span className="font-black text-gray-900">{source.percentage}%</span></div><div className={`w-full h-2 rounded-full overflow-hidden ${source.bgTrack}`}><div className={`h-full rounded-full transition-all duration-1000 ${source.color}`} style={{ width: `${source.percentage}%` }} /></div></div></div>
                    )
                  })}
                </div>
              </div>
            </div>
            <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end flex-shrink-0"><Button color="primary" onPress={() => setIsTotalViewsModalOpen(false)} className="font-bold rounded-xl">Cerrar analíticas</Button></div>
          </div>
        </div>
      )}

    </div>
  );
}