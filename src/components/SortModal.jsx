// SortModal.jsx - Enhanced with Field-Specific Controls
import React, { useState } from 'react';
import { XMarkIcon, ChevronUpIcon, ChevronDownIcon, Bars3Icon, CalendarIcon, ChevronDownIcon as DropdownIcon } from '@heroicons/react/24/outline';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  useDraggable,
  useDroppable,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';


const availableFields = [
  { value: 'name', label: 'Client Name', icon: '👤', type: 'text' },
  { value: 'createdAt', label: 'Created At', icon: '📅', type: 'dateRange' },
  { value: 'updatedAt', label: 'Updated At', icon: '📝', type: 'dropdown' },
  { value: 'id', label: 'Client ID', icon: '🔢', type: 'input' },
];

// Dropdown options for Updated By field
const updatedByOptions = [
  { value: 'hello world', label: 'hello world' },
  { value: 'admin user', label: 'admin user' },
  { value: 'system', label: 'system' },
  { value: 'manager', label: 'manager' },
];

// Field-specific control component
const FieldSpecificControl = ({ field, criterion, onCriterionUpdate }) => {
  const fieldInfo = availableFields.find(f => f.value === field);
  
  switch (fieldInfo?.type) {
    case 'dateRange':
      return (
        <div className="mt-2 space-y-2">
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">Date Range</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex flex-col">
              <label className="text-xs text-gray-500 mb-1">From</label>
              <input
                type="date"
                value={criterion.dateFrom || ''}
                onChange={(e) => onCriterionUpdate({ ...criterion, dateFrom: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="flex flex-col">
              <label className="text-xs text-gray-500 mb-1">To</label>
              <input
                type="date"
                value={criterion.dateTo || ''}
                onChange={(e) => onCriterionUpdate({ ...criterion, dateTo: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>
      );

    case 'dropdown':
      return (
        <div className="mt-2">
          <div className="flex items-center gap-2 mb-2">
            <DropdownIcon className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">Updated By</span>
          </div>
          <select
            value={criterion.selectedValue || ''}
            onChange={(e) => onCriterionUpdate({ ...criterion, selectedValue: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
          >
            <option value="">Select user...</option>
            {updatedByOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      );

    case 'input':
      return (
        <div className="mt-2">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">🔢</span>
            <span className="text-sm font-medium text-gray-700">Client ID</span>
          </div>
          <input
            type="number"
            placeholder="Enter Client ID..."
            value={criterion.inputValue || ''}
            onChange={(e) => onCriterionUpdate({ ...criterion, inputValue: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      );

    default:
      return null;
  }
};

// Draggable Field Component (Left side) - Same as before
const DraggableField = ({ field, isUsed }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: `available-${field.value}`,
    data: {
      type: 'field',
      field: field,
    },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : isUsed ? 0.3 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg cursor-grab hover:cursor-grabbing hover:bg-gray-50 ${
        isUsed ? 'opacity-30 cursor-not-allowed' : ''
      }`}
    >
      <Bars3Icon className="w-4 h-4 text-gray-400" />
      <span className="text-lg">{field.icon}</span>
      <span className="font-medium text-gray-900">{field.label}</span>
      <span className="text-xs text-gray-500 ml-auto">
        {field.type === 'dateRange' && 'Date Range'}
        {field.type === 'dropdown' && 'Dropdown'}
        {field.type === 'input' && 'Input'}
        {field.type === 'text' && 'Text'}
      </span>
    </div>
  );
};

// Enhanced Sortable Criterion Component (Right side)
const SortableCriterion = ({ id, field, direction, criterion, onDirectionChange, onRemove, onCriterionUpdate }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ 
    id,
    data: {
      type: 'criterion',
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const fieldInfo = availableFields.find(f => f.value === field);
  const showSortButtons = fieldInfo?.type === 'text' || fieldInfo?.type === 'input';

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white border border-gray-200 rounded-lg shadow-sm p-3"
    >
      {/* Header with drag handle and field info */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            className="cursor-grab hover:cursor-grabbing p-1 text-gray-400 hover:text-gray-600"
            {...attributes}
            {...listeners}
          >
            <Bars3Icon className="w-4 h-4" />
          </button>
          <span className="text-lg">{fieldInfo?.icon}</span>
          <span className="font-medium text-gray-900">{fieldInfo?.label}</span>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Show sort buttons only for text and input fields */}
          {showSortButtons && (
            <div className="flex items-center bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => onDirectionChange('asc')}
                className={`px-3 py-1 text-sm rounded-md flex items-center gap-1 ${
                  direction === 'asc'
                    ? 'bg-blue-100 text-blue-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <ChevronUpIcon className="w-4 h-4" />
                {field === 'createdAt' || field === 'updatedAt' ? 'Newest to Oldest' : 'A-Z'}
              </button>
              <button
                onClick={() => onDirectionChange('desc')}
                className={`px-3 py-1 text-sm rounded-md flex items-center gap-1 ${
                  direction === 'desc'
                    ? 'bg-blue-100 text-blue-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <ChevronDownIcon className="w-4 h-4" />
                {field === 'createdAt' || field === 'updatedAt' ? 'Oldest to Newest' : 'Z-A'}
              </button>
            </div>
          )}
          <button
            onClick={onRemove}
            className="p-1 text-gray-400 hover:text-red-500"
          >
            <XMarkIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Field-specific controls */}
      <FieldSpecificControl
        field={field}
        criterion={criterion}
        onCriterionUpdate={onCriterionUpdate}
      />
    </div>
  );
};

// Droppable Zone Component - Same as before
const DroppableZone = ({ children, isEmpty }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: 'sort-criteria-zone',
  });

  return (
    <div
      ref={setNodeRef}
      className={`min-h-[200px] p-4 border-2 border-dashed rounded-lg transition-colors ${
        isOver
          ? 'border-blue-400 bg-blue-50'
          : isEmpty
          ? 'border-gray-300'
          : 'border-transparent'
      }`}
    >
      {isEmpty ? (
        <div className="flex flex-col items-center justify-center h-full text-center py-8">
          <div className="text-gray-400 mb-2">
            <Bars3Icon className="w-8 h-8 mx-auto" />
          </div>
          <p className="text-gray-500 font-medium">Drag fields here to sort</p>
          <p className="text-gray-400 text-sm">Each field type will show different controls</p>
        </div>
      ) : (
        <div className="space-y-3">
          {children}
        </div>
      )}
    </div>
  );
};

// Main SortModal Component
const SortModal = ({ isOpen, onClose, sortCriteria, setSortCriteria }) => {
  const [localSortCriteria, setLocalSortCriteria] = useState(sortCriteria);
  const [activeId, setActiveId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    // Handle dragging from available fields to sort criteria
    if (active.data.current?.type === 'field') {
      const field = active.data.current.field;
      
      // Check if field is already used
      const isAlreadyUsed = localSortCriteria.some(criterion => criterion.field === field.value);
      if (isAlreadyUsed) return;

      // Add new criterion with field-specific default values
      const newCriterion = {
        id: Date.now().toString(),
        field: field.value,
        direction: 'asc',
        // Field-specific default values
        ...(field.type === 'dateRange' && { dateFrom: '', dateTo: '' }),
        ...(field.type === 'dropdown' && { selectedValue: '' }),
        ...(field.type === 'input' && { inputValue: '' }),
      };
      setLocalSortCriteria([...localSortCriteria, newCriterion]);
      return;
    }

    // Handle reordering within sort criteria
    if (active.data.current?.type === 'criterion' && over.data.current?.type === 'criterion') {
      if (active.id !== over.id) {
        setLocalSortCriteria((items) => {
          const oldIndex = items.findIndex(item => item.id === active.id);
          const newIndex = items.findIndex(item => item.id === over.id);
          return arrayMove(items, oldIndex, newIndex);
        });
      }
    }
  };

  const updateDirection = (id, direction) => {
    setLocalSortCriteria(prev =>
      prev.map(item =>
        item.id === id ? { ...item, direction } : item
      )
    );
  };

  const updateCriterion = (id, updatedCriterion) => {
    setLocalSortCriteria(prev =>
      prev.map(item =>
        item.id === id ? updatedCriterion : item
      )
    );
  };

  const removeCriterion = (id) => {
    setLocalSortCriteria(prev => prev.filter(item => item.id !== id));
  };

  const clearAll = () => {
    setLocalSortCriteria([]);
  };

  const applySort = () => {
    setSortCriteria(localSortCriteria);
    onClose();
  };

  const usedFields = localSortCriteria.map(criterion => criterion.field);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Sort By</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <XMarkIcon className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[calc(90vh-180px)] overflow-y-auto">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <div className="grid grid-cols-2 gap-8">
              {/* Left Side - Available Fields */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Available Fields</h3>
                <div className="space-y-3">
                  {availableFields.map((field) => (
                    <DraggableField
                      key={field.value}
                      field={field}
                      isUsed={usedFields.includes(field.value)}
                    />
                  ))}
                </div>
              </div>

              {/* Right Side - Sort Criteria */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Sort Criteria</h3>
                <DroppableZone isEmpty={localSortCriteria.length === 0}>
                  <SortableContext
                    items={localSortCriteria.map(item => item.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {localSortCriteria.map((criterion) => (
                      <SortableCriterion
                        key={criterion.id}
                        id={criterion.id}
                        field={criterion.field}
                        direction={criterion.direction}
                        criterion={criterion}
                        onDirectionChange={(direction) => updateDirection(criterion.id, direction)}
                        onRemove={() => removeCriterion(criterion.id)}
                        onCriterionUpdate={(updated) => updateCriterion(criterion.id, updated)}
                      />
                    ))}
                  </SortableContext>
                </DroppableZone>
              </div>
            </div>

            {/* Drag Overlay */}
            <DragOverlay>
              {activeId ? (
                <div className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg shadow-lg">
                  <Bars3Icon className="w-4 h-4 text-gray-400" />
                  <span className="text-lg">📋</span>
                  <span className="font-medium text-gray-900">Dragging...</span>
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={clearAll}
            className="text-gray-600 hover:text-gray-800 font-medium"
            disabled={localSortCriteria.length === 0}
          >
            Clear all
          </button>
          <button
            onClick={applySort}
            className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition-colors font-medium"
          >
            Apply Sort
          </button>
        </div>
      </div>
    </div>
  );
};

export default SortModal;
