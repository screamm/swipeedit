import React, { useState } from 'react';
import { Filter, ChevronDown } from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { Template } from '@/types';
import { mockTemplates, templateCategories } from '@/data/mockTemplates';

export const TemplatesView: React.FC = () => {
  const { selectTemplate, setActiveView } = useAppStore();
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedSection, setSelectedSection] = useState<'popular' | 'layouts' | 'seasonal' | 'industry'>('popular');

  const handleTemplateClick = (template: Template) => {
    selectTemplate(template);
    setActiveView('editor');
  };

  const toggleCategory = (categoryId: string) => {
    setSelectedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const filteredTemplates = selectedCategories.length > 0
    ? mockTemplates.filter(t => selectedCategories.includes(t.category.id))
    : mockTemplates;

  return (
    <div className="flex h-[calc(100vh-3.5rem)]">
      {/* Filter Sidebar */}
      <div className="w-64 border-r border-border p-4 overflow-y-auto">
        <div className="flex items-center gap-2 mb-6">
          <Filter size={18} />
          <h3 className="font-semibold">Filter</h3>
        </div>

        {/* Category Filters */}
        <div>
          <button className="flex items-center justify-between w-full py-2 text-sm font-medium">
            <span>Pris</span>
            <ChevronDown size={16} />
          </button>
          <div className="space-y-2 mt-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="rounded" />
              <span>Gratis</span>
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="rounded" />
              <span>Premium</span>
            </label>
          </div>
        </div>

        <div className="mt-6">
          <button className="flex items-center justify-between w-full py-2 text-sm font-medium">
            <span>Storlek</span>
            <ChevronDown size={16} />
          </button>
          <div className="space-y-2 mt-2">
            {templateCategories.map(category => (
              <label key={category.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(category.id)}
                  onChange={() => toggleCategory(category.id)}
                  className="rounded"
                />
                <span>{category.name}</span>
                {category.count && (
                  <span className="text-xs text-muted-foreground">({category.count})</span>
                )}
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Header Tabs */}
        <div className="border-b border-border">
          <div className="p-4 px-6">
            <h1 className="text-2xl font-bold mb-4">Utforska</h1>
            <div className="flex gap-6">
              {[
                { id: 'popular', label: 'Populära mallar' },
                { id: 'layouts', label: 'Layouter' },
                { id: 'seasonal', label: 'Säsongsbetonade ögonblick' },
                { id: 'industry', label: 'Branscher' },
              ].map(section => (
                <button
                  key={section.id}
                  onClick={() => setSelectedSection(section.id as any)}
                  className={`pb-2 border-b-2 transition-colors ${
                    selectedSection === section.id ? 'border-primary text-primary' : 'border-transparent'
                  }`}
                >
                  {section.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Templates Grid */}
        <div className="p-6">
          <div className="grid grid-cols-5 gap-4">
            {filteredTemplates.map(template => (
              <TemplateCard
                key={template.id}
                template={template}
                onClick={() => handleTemplateClick(template)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const TemplateCard: React.FC<{ template: Template; onClick: () => void }> = ({ template, onClick }) => {
  return (
    <div className="template-card group cursor-pointer" onClick={onClick}>
      <div className="aspect-[3/4] bg-muted relative overflow-hidden">
        {template.thumbnail ? (
          <img
            src={template.thumbnail}
            alt={template.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/10">
            <span className="text-2xl font-bold text-primary/40">{template.title[0]}</span>
          </div>
        )}
        {template.isPremium && (
          <div className="absolute top-2 right-2 bg-yellow-500 text-black text-xs px-2 py-0.5 rounded font-semibold">
            PRO
          </div>
        )}
      </div>
      <div className="p-3">
        <h3 className="text-sm font-medium truncate">{template.title}</h3>
        <p className="text-xs text-muted-foreground">{template.category.name}</p>
      </div>
    </div>
  );
};