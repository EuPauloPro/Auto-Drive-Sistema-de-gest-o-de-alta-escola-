'use client';

import React, { useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import { Bold, Italic, Underline, List, ListOrdered, Type, Trash2, AlignLeft, AlignCenter, AlignRight, AlignJustify, Minus, Palette, Eraser } from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export interface RichTextEditorHandle {
  insertHTML: (html: string) => void;
}

const RichTextEditor = forwardRef<RichTextEditorHandle, RichTextEditorProps>(({ value, onChange, className = '' }, ref) => {
  const editorRef = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({
    insertHTML: (html: string) => {
      if (editorRef.current) {
        editorRef.current.focus();
        document.execCommand('insertHTML', false, html);
        handleInput();
      }
    }
  }));

  // Sincroniza o conteúdo apenas quando necessário para evitar loops e erros de hooks
  useEffect(() => {
    if (editorRef.current) {
      const currentHTML = editorRef.current.innerHTML;
      if (value !== undefined && value !== currentHTML) {
        editorRef.current.innerHTML = value;
      }
    }
  }, [value]);

  const handleInput = () => {
    if (editorRef.current) {
      const newValue = editorRef.current.innerHTML;
      onChange(newValue);
    }
  };

  const execCommand = (command: string, value: string | undefined = undefined) => {
    document.execCommand(command, false, value);
    handleInput();
  };

  return (
    <div className={`flex flex-col border border-slate-200 rounded-3xl overflow-hidden bg-white shadow-sm ${className}`}>
      {/* Toolbar */}
      <div className="flex items-center gap-1 p-2 bg-slate-50 border-b border-slate-100 flex-wrap">
        <ToolbarButton onClick={() => execCommand('bold')} icon={<Bold className="w-4 h-4" />} title="Negrito" />
        <ToolbarButton onClick={() => execCommand('italic')} icon={<Italic className="w-4 h-4" />} title="Itálico" />
        <ToolbarButton onClick={() => execCommand('underline')} icon={<Underline className="w-4 h-4" />} title="Sublinhado" />
        <div className="w-px h-6 bg-slate-200 mx-1" />
        <ToolbarButton onClick={() => execCommand('insertUnorderedList')} icon={<List className="w-4 h-4" />} title="Lista Marcadores" />
        <ToolbarButton onClick={() => execCommand('insertOrderedList')} icon={<ListOrdered className="w-4 h-4" />} title="Lista Numerada" />
        <div className="w-px h-6 bg-slate-200 mx-1" />
        <ToolbarButton onClick={() => execCommand('justifyLeft')} icon={<AlignLeft className="w-4 h-4" />} title="Alinhar Esquerda" />
        <ToolbarButton onClick={() => execCommand('justifyCenter')} icon={<AlignCenter className="w-4 h-4" />} title="Centralizar" />
        <ToolbarButton onClick={() => execCommand('justifyRight')} icon={<AlignRight className="w-4 h-4" />} title="Alinhar Direita" />
        <ToolbarButton onClick={() => execCommand('justifyFull')} icon={<AlignJustify className="w-4 h-4" />} title="Justificar" />
        <div className="w-px h-6 bg-slate-200 mx-1" />
        <ToolbarButton onClick={() => execCommand('insertHorizontalRule')} icon={<Minus className="w-4 h-4" />} title="Linha Horizontal" />
        <ToolbarButton 
          onClick={() => {
            const color = prompt('Cor (hex ou nome):', '#000000');
            if (color) execCommand('foreColor', color);
          }} 
          icon={<Palette className="w-4 h-4" />} 
          title="Cor do Texto" 
        />
        <div className="w-px h-6 bg-slate-200 mx-1" />
        <ToolbarButton 
          onClick={() => {
            const size = prompt('Tamanho da fonte (1-7):', '3');
            if (size) execCommand('fontSize', size);
          }} 
          icon={<Type className="w-4 h-4" />} 
          title="Tamanho da Fonte" 
        />
        <div className="w-px h-6 bg-slate-200 mx-1" />
        <ToolbarButton onClick={() => execCommand('removeFormat')} icon={<Eraser className="w-4 h-4" />} title="Limpar Formatação" />
        <div className="w-px h-6 bg-slate-200 mx-1" />
        <ToolbarButton 
          onClick={() => {
             if (confirm('Tem certeza que deseja apagar TODO o conteúdo?')) {
               if (editorRef.current) {
                 editorRef.current.innerHTML = '';
                 handleInput();
               }
             }
          }} 
          icon={<Trash2 className="w-4 h-4" />} 
          title="Apagar Tudo"
          className="text-red-500 hover:bg-red-50"
        />
      </div>

      {/* Editable Area */}
      <div className="flex-1 bg-slate-100 p-8 overflow-y-auto min-h-[600px] flex justify-center">
        <div
          ref={editorRef}
          contentEditable
          onInput={handleInput}
          className="w-full max-w-[800px] bg-white shadow-2xl p-[60px] outline-none prose prose-slate min-h-[1100px] border border-slate-200"
          style={{ 
            fontFamily: 'Arial, sans-serif',
            lineHeight: '1.6'
          }}
        />
      </div>
    </div>
  );
});

RichTextEditor.displayName = 'RichTextEditor';

function ToolbarButton({ onClick, icon, title, className = '' }: { onClick: () => void, icon: React.ReactNode, title: string, className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all text-slate-600 ${className}`}
    >
      {icon}
    </button>
  );
}

export default RichTextEditor;
