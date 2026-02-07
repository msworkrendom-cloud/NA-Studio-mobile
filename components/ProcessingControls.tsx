import React, { useState } from 'react';
import { Plus, Trash2, Wand2, Sparkles, Pencil, Save, X, Loader2 } from 'lucide-react';
import { CustomFilter, UserRole } from '../types';

interface ProcessingControlsProps {
  filters: CustomFilter[];
  onAddFilter: (filter: CustomFilter) => Promise<void>;
  onRemoveFilter: (id: string) => Promise<void>;
  onEditFilter: (id: string, updatedFilter: Partial<CustomFilter>) => Promise<void>;
  onSelectFilter: (prompt: string) => void;
  isProcessing: boolean;
  disabled: boolean;
  userRole: UserRole;
}

const ProcessingControls: React.FC<ProcessingControlsProps> = ({ 
  filters, 
  onAddFilter, 
  onRemoveFilter,
  onEditFilter,
  onSelectFilter, 
  isProcessing, 
  disabled,
  userRole
}) => {
  const [name, setName] = useState('');
  const [prompt, setPrompt] = useState('');
  const [isActionLoading, setIsActionLoading] = useState(false);
  
  // Edit mode state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editPrompt, setEditPrompt] = useState('');

  const isAdmin = userRole === 'admin';

  const handleAdd = async () => {
    if (!name.trim() || !prompt.trim()) return;
    setIsActionLoading(true);
    await onAddFilter({
      id: '', // Placeholder, Firestore will generate
      name: name.trim(),
      prompt: prompt.trim()
    });
    setName('');
    setPrompt('');
    setIsActionLoading(false);
  };

  const handleRemove = async (id: string) => {
    if(confirm('Are you sure you want to delete this filter?')) {
      setIsActionLoading(true);
      await onRemoveFilter(id);
      setIsActionLoading(false);
    }
  };

  const startEditing = (filter: CustomFilter) => {
    setEditingId(filter.id);
    setEditName(filter.name);
    setEditPrompt(filter.prompt);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditName('');
    setEditPrompt('');
  };

  const saveEdit = async () => {
    if (editingId && editName.trim() && editPrompt.trim()) {
      setIsActionLoading(true);
      await onEditFilter(editingId, { name: editName.trim(), prompt: editPrompt.trim() });
      cancelEditing();
      setIsActionLoading(false);
    }
  };

  return (
    <div className="space-y-8 w-full relative">
       {/* Global Loading Overlay for Admin Actions */}
       {isActionLoading && (
         <div className="absolute inset-0 z-50 bg-white/50 backdrop-blur-sm flex items-center justify-center rounded-xl">
           <Loader2 className="w-8 h-8 text-brand-600 animate-spin" />
         </div>
       )}

       {/* Creation Form - Admin Only */}
       {isAdmin && (
         <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden transition-all">
           <div className="absolute top-0 left-0 w-1 h-full bg-brand-500"></div>
           <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-brand-500" />
              Admin: Add New Filter
           </h3>
           <div className="space-y-4">
             <div>
               <label className="block text-xs font-medium text-slate-500 mb-1">Filter Name</label>
               <input 
                 type="text" 
                 placeholder="e.g. 'Cyberpunk Background' or 'Formal Suit'"
                 className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none text-sm transition-all"
                 value={name}
                 onChange={(e) => setName(e.target.value)}
                 disabled={isActionLoading}
               />
             </div>
             <div>
               <label className="block text-xs font-medium text-slate-500 mb-1">AI Prompt Instruction</label>
               <textarea 
                 placeholder="Describe exactly how you want the AI to process the image..."
                 className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none text-sm h-24 resize-none transition-all"
                 value={prompt}
                 onChange={(e) => setPrompt(e.target.value)}
                 disabled={isActionLoading}
               />
             </div>
             <button
               onClick={handleAdd}
               disabled={!name.trim() || !prompt.trim() || isActionLoading}
               className="w-full bg-slate-900 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center space-x-2"
             >
               <Plus className="w-4 h-4" />
               <span>Add Filter</span>
             </button>
           </div>
         </div>
       )}

       {/* Filter List */}
       <div className="space-y-4">
         <h3 className="font-semibold text-slate-900 flex items-center justify-between">
            <span>Available Filters</span>
            <span className="text-xs font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">{filters.length}</span>
         </h3>
         
         {filters.length === 0 ? (
           <div className="text-center p-8 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
             <Wand2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
             <p className="text-slate-500 text-sm font-medium">No filters available.</p>
             {isAdmin && <p className="text-slate-400 text-xs mt-1">Create your first custom AI filter above.</p>}
           </div>
         ) : (
           <div className="grid grid-cols-1 gap-3">
             {filters.map(filter => {
               const isEditing = editingId === filter.id;

               // Edit Mode UI
               if (isEditing) {
                 return (
                   <div key={filter.id} className="bg-white p-4 rounded-xl border-2 border-brand-200 shadow-sm space-y-3 animate-in fade-in zoom-in-95 duration-200">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-brand-600 uppercase tracking-wide">Editing Filter</span>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1">Name</label>
                        <input 
                          type="text" 
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full p-2 border border-slate-300 rounded text-sm font-semibold focus:ring-1 focus:ring-brand-500 outline-none"
                          autoFocus
                          disabled={isActionLoading}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1">Prompt</label>
                        <textarea 
                          value={editPrompt}
                          onChange={(e) => setEditPrompt(e.target.value)}
                          className="w-full p-2 border border-slate-300 rounded text-sm h-20 resize-none focus:ring-1 focus:ring-brand-500 outline-none"
                          disabled={isActionLoading}
                        />
                      </div>
                      <div className="flex gap-2 pt-1">
                        <button onClick={saveEdit} disabled={isActionLoading} className="flex-1 bg-brand-600 text-white py-2 rounded-lg text-sm hover:bg-brand-700 flex items-center justify-center gap-1 font-medium transition-colors">
                          <Save className="w-4 h-4" /> Save
                        </button>
                        <button onClick={cancelEditing} disabled={isActionLoading} className="px-4 bg-slate-100 text-slate-600 py-2 rounded-lg text-sm hover:bg-slate-200 flex items-center justify-center gap-1 font-medium transition-colors">
                          <X className="w-4 h-4" /> Cancel
                        </button>
                      </div>
                   </div>
                 );
               }

               // Standard UI
               return (
                 <div key={filter.id} className="group flex items-center gap-2">
                   <button
                     onClick={() => onSelectFilter(filter.prompt)}
                     disabled={disabled || isProcessing}
                     className={`
                       flex-1 relative overflow-hidden flex items-center p-3.5 rounded-xl border text-left transition-all duration-200
                       ${disabled 
                         ? 'bg-gray-50 border-gray-100 text-gray-400 cursor-not-allowed' 
                         : 'bg-white border-slate-200 hover:border-brand-500 hover:shadow-md hover:-translate-y-0.5 text-slate-700'
                       }
                     `}
                   >
                     <div className={`
                       p-2.5 rounded-lg mr-3 transition-colors
                       ${disabled ? 'bg-slate-100' : 'bg-brand-50 text-brand-600 group-hover:bg-brand-100'}
                     `}>
                       <Wand2 className="w-5 h-5" />
                     </div>
                     <div className="min-w-0 flex-1">
                       <p className={`font-semibold text-sm truncate ${disabled ? 'text-gray-400' : 'text-slate-900'}`}>{filter.name}</p>
                       <p className="text-xs text-slate-400 truncate mt-0.5">{filter.prompt}</p>
                     </div>
                     
                     {/* Processing Spinner Overlay */}
                     {isProcessing && !disabled && (
                      <div className="absolute inset-0 bg-white/80 backdrop-blur-[1px] flex items-center justify-center z-10">
                        <div className="flex items-center space-x-2 text-brand-600">
                          <div className="w-4 h-4 border-2 border-brand-600 border-t-transparent rounded-full animate-spin"></div>
                          <span className="text-xs font-medium">Processing...</span>
                        </div>
                      </div>
                     )}
                   </button>
                   
                   {/* Management Buttons - Strictly Admin Only */}
                   {isAdmin && (
                     <>
                       <button 
                         onClick={() => startEditing(filter)}
                         disabled={disabled || isProcessing}
                         className="p-3.5 bg-white border border-slate-200 text-slate-400 hover:text-brand-600 hover:border-brand-200 hover:bg-brand-50 rounded-xl transition-all"
                         title="Edit Filter"
                       >
                         <Pencil className="w-5 h-5" />
                       </button>
                       <button 
                         onClick={() => handleRemove(filter.id)}
                         disabled={disabled || isProcessing}
                         className="p-3.5 bg-white border border-slate-200 text-slate-400 hover:text-red-600 hover:border-red-200 hover:bg-red-50 rounded-xl transition-all"
                         title="Remove Filter"
                       >
                         <Trash2 className="w-5 h-5" />
                       </button>
                     </>
                   )}
                 </div>
               );
             })}
           </div>
         )}
       </div>
    </div>
  );
};

export default ProcessingControls;