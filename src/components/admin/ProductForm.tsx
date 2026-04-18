import { useState } from "react";
import { Product, ProductInput } from "@/hooks/useProducts";
import { Loader2, ChevronDown, ChevronUp } from "lucide-react";
import {
  CATEGORIES,
  APPLICABLE_SURFACES,
  FEATURES,
  ENVIRONMENTAL_CONDITIONS,
  PRECAUTIONS,
} from "@/lib/productOptions";

interface ProductFormProps {
  initialData?: Product;
  products: Product[];
  onSubmit: (data: ProductInput) => Promise<void>;
  onCancel: () => void;
}

interface CheckboxGroupProps {
  title: string;
  options: readonly { id: string; label: string; category?: string }[];
  selected: string[];
  onChange: (selected: string[]) => void;
  colorClass?: string;
}

function CheckboxGroup({ title, options, selected, onChange, colorClass = "bg-secondary" }: CheckboxGroupProps) {
  const [isExpanded, setIsExpanded] = useState(selected.length > 0);

  const toggle = (id: string) => {
    if (selected.includes(id)) {
      onChange(selected.filter(s => s !== id));
    } else {
      onChange([...selected, id]);
    }
  };

  // Agrupar por categoría si existe
  const hasCategories = options.some(o => 'category' in o && o.category);
  const groupedOptions = hasCategories
    ? options.reduce((acc, opt) => {
        const cat = (opt as { category?: string }).category || 'otros';
        if (!acc[cat]) acc[cat] = [];
        acc[cat].push(opt);
        return acc;
      }, {} as Record<string, typeof options[number][]>)
    : { all: [...options] };

  const categoryLabels: Record<string, string> = {
    madera: "🪵 Madera",
    metal: "🔧 Metales",
    muro: "🧱 Muros y Concreto",
    piso: "🚗 Pisos y Tráfico",
    especial: "✨ Especiales",
    all: "",
  };

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between px-4 py-3 bg-muted/30 hover:bg-muted/50 transition-colors"
      >
        <span className="font-medium text-sm">
          {title}
          {selected.length > 0 && (
            <span className="ml-2 text-xs text-muted-foreground">
              ({selected.length} seleccionados)
            </span>
          )}
        </span>
        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>
      
      {isExpanded && (
        <div className="p-4 space-y-4">
          {Object.entries(groupedOptions).map(([category, opts]) => (
            <div key={category}>
              {category !== 'all' && (
                <p className="text-xs font-medium text-muted-foreground mb-2">
                  {categoryLabels[category] || category}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                {opts.map((opt) => (
                  <label
                    key={opt.id}
                    className={`
                      flex items-center gap-2 px-3 py-1.5 rounded-full text-sm cursor-pointer
                      transition-all border
                      ${selected.includes(opt.id) 
                        ? `${colorClass} border-transparent font-medium` 
                        : 'bg-background border-border hover:border-muted-foreground/50'
                      }
                    `}
                  >
                    <input
                      type="checkbox"
                      checked={selected.includes(opt.id)}
                      onChange={() => toggle(opt.id)}
                      className="sr-only"
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProductForm({ initialData, products, onSubmit, onCancel }: ProductFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [name, setName] = useState(initialData?.name || "");
  const [serie, setSerie] = useState(initialData?.serie || "");
  const [category, setCategory] = useState(initialData?.category || CATEGORIES[0]);
  const [description, setDescription] = useState(initialData?.description || "");
  
  // Convertir arrays existentes a IDs (para compatibilidad con datos antiguos)
  const [selectedSurfaces, setSelectedSurfaces] = useState<string[]>(
    initialData?.applicable_surfaces || []
  );
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>(
    initialData?.features || []
  );
  const [selectedConditions, setSelectedConditions] = useState<string[]>(
    initialData?.environmental_conditions || []
  );
  const [selectedPrecautions, setSelectedPrecautions] = useState<string[]>(
    initialData?.precautions || []
  );
  
  const [requiresPrimer, setRequiresPrimer] = useState(initialData?.requires_primer || false);
  const [primerProductId, setPrimerProductId] = useState(initialData?.primer_product_id || "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !category) return;

    setIsSubmitting(true);
    await onSubmit({
      name: name.trim(),
      serie: serie.trim() || undefined,
      category,
      description: description.trim() || undefined,
      features: selectedFeatures,
      applicable_surfaces: selectedSurfaces,
      environmental_conditions: selectedConditions,
      precautions: selectedPrecautions,
      requires_primer: requiresPrimer,
      primer_product_id: primerProductId || undefined,
    });
    setIsSubmitting(false);
  };

  const primerOptions = products.filter(p => 
    p.id !== initialData?.id && 
    (p.category === "Primarios" || p.name.toLowerCase().includes("primario"))
  );

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
      {/* Basic Info */}
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">Nombre del Producto *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej: Esmalte Acrílico Sayer"
            className="w-full px-4 py-2 rounded-lg border border-border bg-background focus:ring-2 focus:ring-accent"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Serie</label>
          <input
            type="text"
            value={serie}
            onChange={(e) => setSerie(e.target.value)}
            placeholder="Ej: V-00xx"
            className="w-full px-4 py-2 rounded-lg border border-border bg-background focus:ring-2 focus:ring-accent"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Categoría / Línea *</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full px-4 py-2 rounded-lg border border-border bg-background focus:ring-2 focus:ring-accent"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">
          Descripción adicional
          <span className="text-xs text-muted-foreground ml-2">(opcional, para información extra)</span>
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          placeholder="Información adicional que no cubren las opciones predefinidas..."
          className="w-full px-4 py-2 rounded-lg border border-border bg-background focus:ring-2 focus:ring-accent resize-none"
        />
      </div>

      {/* Applicable Surfaces - Most important for matching */}
      <div className="border-l-4 border-accent pl-4">
        <p className="text-xs text-accent font-medium mb-2">⚡ Importante para la recomendación de IA</p>
        <CheckboxGroup
          title="Superficies de Uso Aplicables"
          options={APPLICABLE_SURFACES}
          selected={selectedSurfaces}
          onChange={setSelectedSurfaces}
          colorClass="bg-accent/20 text-accent"
        />
      </div>

      {/* Features */}
      <CheckboxGroup
        title="Características del Producto"
        options={FEATURES}
        selected={selectedFeatures}
        onChange={setSelectedFeatures}
        colorClass="bg-secondary"
      />

      {/* Environmental Conditions */}
      <CheckboxGroup
        title="Condiciones Ambientales"
        options={ENVIRONMENTAL_CONDITIONS}
        selected={selectedConditions}
        onChange={setSelectedConditions}
        colorClass="bg-moss/20 text-moss"
      />

      {/* Precautions */}
      <CheckboxGroup
        title="Precauciones de Aplicación"
        options={PRECAUTIONS}
        selected={selectedPrecautions}
        onChange={setSelectedPrecautions}
        colorClass="bg-wine/20 text-wine"
      />

      {/* Primer */}
      <div className="flex items-center gap-4 p-4 bg-muted/30 rounded-lg">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={requiresPrimer}
            onChange={(e) => setRequiresPrimer(e.target.checked)}
            className="w-4 h-4 rounded border-border text-accent focus:ring-accent"
          />
          <span className="text-sm font-medium">Este producto requiere primario/sellador</span>
        </label>
      </div>

      {requiresPrimer && primerOptions.length > 0 && (
        <div>
          <label className="block text-sm font-medium mb-2">Producto Primario Recomendado</label>
          <select
            value={primerProductId}
            onChange={(e) => setPrimerProductId(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-border bg-background focus:ring-2 focus:ring-accent"
          >
            <option value="">Seleccionar primario...</option>
            {primerOptions.map((p) => (
              <option key={p.id} value={p.id}>{p.name} ({p.serie})</option>
            ))}
          </select>
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t border-border sticky bottom-0 bg-card">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-lg text-muted-foreground hover:text-foreground transition-colors"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isSubmitting || !name.trim() || selectedSurfaces.length === 0}
          className="px-6 py-2 rounded-lg bg-accent text-accent-foreground font-medium
                   hover:bg-accent/90 transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
          {initialData ? "Guardar Cambios" : "Crear Producto"}
        </button>
      </div>
    </form>
  );
}
