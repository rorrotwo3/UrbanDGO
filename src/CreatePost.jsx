import { useState } from "react";
import { supabase } from "./supabase"; 
import { Button, Card, Chip, CloseButton } from "@heroui/react";
import { ImagePlus, MapPin, Tag, Heart, MessageCircle, Bookmark, Circle, ChevronDown, AlertTriangle, Loader2 } from "lucide-react";

// ==========================================
// COMPONENTE: Crear Publicación (Conectado a BD)
// ==========================================
export default function CreatePost({ onClose }) {
  const [formData, setFormData] = useState({
    title: "",
    type: "emprendimiento",
    location: "",
    description: "",
    image_url: null, 
    event_date: ""
  });

  const [tags, setTags] = useState([]);
  const [currentTag, setCurrentTag] = useState("");
  
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false); 

  const todayString = new Date().toISOString().split('T')[0];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddTag = (e) => {
    if (e.key === 'Enter' && currentTag.trim() !== '') {
      e.preventDefault();
      if (!tags.includes(currentTag.trim()) && tags.length < 5) {
        setTags([...tags, currentTag.trim()]);
      }
      setCurrentTag("");
    }
  };

  const removeTag = (tagToRemove) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image_url: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };


  // --- LÓGICA PARA REGRESAR AL DASHBOARD ---
  const handleReturn = () => {
    if (onClose) {
      onClose(); 
    } else {
      window.location.assign("/"); 
    }
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    setIsSubmitted(true); 

    const isDateValid = formData.type !== 'evento' || formData.event_date !== "";
    const isValid = formData.title.trim() !== "" && 
                    formData.location.trim() !== "" && 
                    formData.description.trim() !== "" && 
                    formData.image_url !== null &&
                    isDateValid;

    if (!isValid) {
      setIsAlertOpen(true); 
      return;
    }

    setIsPublishing(true);

    try {
      const { error } = await supabase
        .from('posts')
        .insert([
          {
            title: formData.title,
            type: formData.type,
            location: formData.location,
            description: formData.description,
            image_url: formData.image_url, 
            event_date: formData.type === 'evento' ? formData.event_date : null,
            tags: tags, 
            likes_count: 0
          }
        ]);

      if (error) throw error;

      alert("¡Publicación guardada exitosamente!");
      handleReturn(); 
    } catch (error) {
      console.error("Error al publicar:", error);
      alert("Hubo un problema de conexión con la base de datos.");
      setIsPublishing(false); 
    }
  };

  const getTypeColor = (type) => {
    switch(type) {
      case 'evento': return 'warning';
      case 'emprendimiento': return 'success';
      case 'turismo': return 'primary';
      default: return 'default';
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col md:flex-row relative">
      
      {/* BOTÓN DE CERRAR */}
      <div className="absolute top-6 right-6 md:left-6 z-50">
        <CloseButton 
          onPress={handleReturn} 
          onClick={handleReturn}
          className="bg-white shadow-md hover:bg-gray-100 border border-gray-200" 
        />
      </div>

      {/* ========================================== */}
      {/* MITAD IZQUIERDA: FORMULARIO DE CREACIÓN */}
      {/* ========================================== */}
      <div className="w-full md:w-1/2 p-6 pt-20 md:p-12 md:pt-20 overflow-y-auto md:h-screen bg-white shadow-xl z-10 border-b md:border-b-0 md:border-r border-gray-100">
        
        <div className="mb-8">
          <h1 className="text-3xl font-black text-blue-600 tracking-tight">Crear Publicación</h1>
          <p className="text-gray-500 text-sm mt-1">Conecta tu negocio o evento con miles de duranguenses.</p>
        </div>

        <form className="flex flex-col gap-6" onSubmit={handlePublish}>
          
          {/* ZONA DE IMAGEN */}
          <div className="w-full">
            <label className="text-sm font-bold text-gray-900 mb-2 block">Fotografía Principal *</label>
            <div className={`relative border-2 border-dashed rounded-2xl p-8 hover:bg-gray-50 transition-colors flex flex-col items-center justify-center text-center cursor-pointer overflow-hidden group ${isSubmitted && !formData.image_url ? 'border-danger bg-danger/5' : 'border-gray-300'}`}>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20" />
              {formData.image_url ? (
                <img src={formData.image_url} alt="Preview" className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-30 transition-opacity" />
              ) : (
                <ImagePlus className={`size-10 mb-3 ${isSubmitted && !formData.image_url ? 'text-danger' : 'text-gray-400'}`} />
              )}
              <div className="relative z-10">
                <p className={`font-bold ${isSubmitted && !formData.image_url ? 'text-danger' : 'text-gray-900'}`}>
                  {formData.image_url ? 'Cambiar imagen' : 'Sube una foto de alta calidad'}
                </p>
                <p className="text-xs text-gray-500 mt-1">Formatos recomendados: JPG, PNG</p>
              </div>
            </div>
            {isSubmitted && !formData.image_url && <p className="text-xs text-danger mt-1">La imagen es obligatoria.</p>}
          </div>

          {/* TÍTULO (Nativo) */}
          <div>
            <label className="text-sm font-bold text-gray-900 mb-2 block">Título de la publicación *</label>
            <input 
              type="text"
              name="title" 
              value={formData.title} 
              onChange={handleChange} 
              placeholder="Ej. Bazar Emprende Dgo" 
              className={`w-full h-12 bg-white border-2 rounded-xl px-4 text-sm font-medium transition-colors outline-none shadow-sm ${isSubmitted && formData.title.trim() === "" ? 'border-danger text-danger' : 'border-gray-200 hover:border-gray-400 focus:border-gray-900 text-gray-700'}`}
            />
            {isSubmitted && formData.title.trim() === "" && <p className="text-xs text-danger mt-1">El título es obligatorio.</p>}
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            {/* CATEGORÍA */}
            <div className="w-full sm:w-1/2">
              <label className="text-sm font-bold text-gray-900 mb-2 block">Categoría *</label>
              <div className="relative">
                <select 
                  name="type" 
                  value={formData.type} 
                  onChange={handleChange}
                  className="w-full h-12 bg-white border-2 border-gray-200 hover:border-gray-400 focus:border-gray-900 rounded-xl px-4 text-sm text-gray-700 font-medium appearance-none transition-colors outline-none cursor-pointer shadow-sm"
                >
                  <option value="emprendimiento">Emprendimiento</option>
                  <option value="evento">Evento</option>
                  <option value="turismo">Turismo</option>
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 size-5 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* UBICACIÓN (Nativo) */}
            <div className="w-full sm:w-1/2">
              <label className="text-sm font-bold text-gray-900 mb-2 block">Ubicación *</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
                <input 
                  type="text"
                  name="location" 
                  value={formData.location} 
                  onChange={handleChange} 
                  placeholder="Ej. Centro Histórico" 
                  className={`w-full h-12 bg-white border-2 rounded-xl pl-10 pr-4 text-sm font-medium transition-colors outline-none shadow-sm ${isSubmitted && formData.location.trim() === "" ? 'border-danger text-danger' : 'border-gray-200 hover:border-gray-400 focus:border-gray-900 text-gray-700'}`}
                />
              </div>
              {isSubmitted && formData.location.trim() === "" && <p className="text-xs text-danger mt-1">La ubicación es obligatoria.</p>}
            </div>
          </div>

          {/* FECHA (CONDICIONAL) */}
          {formData.type === 'evento' && (
            <div className="p-5 bg-warning/5 border border-warning/20 rounded-2xl animate-appearance-in">
              <label className="font-bold text-gray-900 mb-2 block">Fecha del Evento *</label>
              <input 
                type="date" 
                name="event_date" 
                value={formData.event_date} 
                onChange={handleChange} 
                min={todayString} 
                className={`w-full h-12 bg-white border-2 rounded-xl px-4 text-sm font-medium transition-colors outline-none shadow-sm cursor-pointer ${isSubmitted && formData.event_date === "" ? 'border-danger text-danger' : 'border-gray-200 hover:border-gray-400 focus:border-gray-900 text-gray-700'}`}
              />
              {isSubmitted && formData.event_date === "" && <p className="text-xs text-danger mt-1">La fecha es obligatoria para eventos.</p>}
            </div>
          )}

          {/* TAGS (Nativo) */}
          <div>
            <label className="text-sm font-bold text-gray-900 mb-2 block">Etiquetas (Presiona Enter)</label>
            <div className="relative">
              <Tag className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
              <input 
                type="text"
                value={currentTag} 
                onChange={(e) => setCurrentTag(e.target.value)} 
                onKeyDown={handleAddTag} 
                placeholder="Escribe y presiona Enter..." 
                className="w-full h-12 bg-white border-2 border-gray-200 hover:border-gray-400 focus:border-gray-900 rounded-xl pl-10 pr-4 text-sm text-gray-700 font-medium transition-colors outline-none shadow-sm"
              />
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {tags.map((tag, index) => (
                <Chip key={index} onClose={() => removeTag(tag)} variant="flat" color="primary" size="sm" className="font-medium">
                  #{tag}
                </Chip>
              ))}
            </div>
          </div>

          {/* DESCRIPCIÓN */}
          <div>
            <label className="text-sm font-bold text-gray-900 mb-2 block">Descripción *</label>
            <textarea 
              name="description" 
              value={formData.description} 
              onChange={handleChange} 
              placeholder="Cuenta más sobre tu lugar o evento..." 
              rows={4} 
              className={`w-full bg-white border-2 rounded-xl p-4 text-sm font-medium transition-colors outline-none resize-y shadow-sm ${isSubmitted && formData.description.trim() === "" ? 'border-danger text-danger' : 'border-gray-200 hover:border-gray-400 focus:border-gray-900 text-gray-700'}`} 
            />
            {isSubmitted && formData.description.trim() === "" && <p className="text-xs text-danger mt-1">La descripción es obligatoria.</p>}
          </div>

          {/* BOTÓN DE PUBLICAR */}
          <Button 
            type="submit" 
            size="lg" 
            variant="solid" 
            disabled={isPublishing}
            className={`text-white font-bold rounded-md shadow-lg mt-4 w-full ${isPublishing ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600'}`}
          >
            {isPublishing ? (
              <div className="flex items-center gap-2">
                <Loader2 className="size-5 animate-spin" /> Publicando...
              </div>
            ) : (
              "Publicar Contenido"
            )}
          </Button>

        </form>
      </div>

      {/* ========================================== */}
      {/* MITAD DERECHA: LIVE PREVIEW */}
      {/* ========================================== */}
      <div className="w-full md:w-1/2 flex flex-col items-center justify-center p-8 md:p-12 bg-gray-50/50">
        
        <div className="mb-6 text-center">
          <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Vista Previa en Vivo</p>
          <h2 className="text-xl font-bold text-gray-900">Así lo verán los usuarios</h2>
        </div>

        <div className="w-full max-w-[320px]">
          <Card className="w-full bg-white border-none shadow-2xl rounded-2xl overflow-hidden flex flex-col pointer-events-none">
            
            <div className="relative h-48 w-full bg-gray-200">
              {formData.image_url ? (
                <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400"><ImagePlus className="size-8" /></div>
              )}
              
              <div className="absolute top-3 left-3">
                <Chip size="sm" color={getTypeColor(formData.type)} variant="flat" className="font-bold backdrop-blur-md bg-white/90">
                  <div className="flex items-center gap-1.5"><Circle className="size-2.5 fill-current" /><span className="capitalize">{formData.type}</span></div>
                </Chip>
              </div>
            </div>

            <div className="p-4 flex flex-col flex-grow gap-1.5">
              <h3 className="text-lg font-bold text-gray-900 leading-tight line-clamp-2">
                {formData.title || "Título de tu publicación"}
              </h3>
              <div className="flex items-center text-gray-400 text-xs mt-1">
                <MapPin className="size-3.5 mr-1 flex-shrink-0" />
                <span className="truncate">{formData.location || "Durango, Dgo."}</span>
              </div>
              
              {tags.length > 0 && (
                <div className="flex gap-1 mt-2 flex-wrap">
                  {tags.map((tag, i) => (
                    <span key={i} className="text-[10px] font-bold text-blue-500 bg-blue-50 px-1.5 py-0.5 rounded-md">#{tag}</span>
                  ))}
                </div>
              )}
            </div>

            <div className="px-4 pb-4 pt-2 flex justify-between items-center border-t border-gray-50">
              <div className="flex items-center gap-3 text-gray-400 text-xs">
                <div className="flex items-center gap-0.5"><Heart className="size-4" /><span>0</span></div>
                <div className="flex items-center gap-0.5"><MessageCircle className="size-4" /><span>0</span></div>
              </div>
              <Bookmark className="size-4 text-gray-400" />
            </div>
          </Card>
        </div>

      </div>

      {/* ========================================== */}
      {/* MODAL / ALERT DIALOG */}
      {/* ========================================== */}
      {isAlertOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-appearance-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[400px] overflow-hidden">
            <div className="p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="size-12 rounded-full bg-danger/10 flex flex-shrink-0 items-center justify-center text-danger">
                  <AlertTriangle className="size-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Campos incompletos</h3>
                </div>
              </div>
              <p className="text-gray-600 text-sm leading-relaxed pl-16">
                No podemos guardar tu publicación. Por favor asegúrate de llenar todos los campos marcados en <span className="font-bold text-danger">rojo</span> y subir una imagen válida.
              </p>
            </div>
            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end">
              <Button 
                variant="solid" 
                color="danger" 
                className="font-bold rounded-md"
                onPress={() => setIsAlertOpen(false)}
              >
                Entendido
              </Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}