// src/components/ClientList.jsx
import React, { useState, useMemo } from 'react';
import { ChevronUpIcon, ChevronDownIcon, FunnelIcon, MagnifyingGlassIcon, XMarkIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { PlusIcon } from '@heroicons/react/24/solid';
import SortModal from './SortModal';
import { mockClients } from '../utils/mockData';

const ClientList = () => {
  const [clients, setClients] = useState(mockClients);
  const [activeTab, setActiveTab] = useState('All');
  const [sortConfig, setSortConfig] = useState({ field: null, direction: null });
  const [sortCriteria, setSortCriteria] = useState([]);
  const [showSortModal, setShowSortModal] = useState(false);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Advanced filtering and sorting based on criteria (same as before)
  const processedClients = useMemo(() => {
    let result = clients;

    // 1. Apply tab filtering
    if (activeTab !== 'All') {
      result = result.filter(client => client.type === activeTab);
    }

    // 2. Apply search filtering
    if (searchQuery.trim()) {
      result = result.filter(client =>
        client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.id.toString().includes(searchQuery)
      );
    }

    // 3. Apply advanced filtering based on sort criteria
    if (sortCriteria.length > 0) {
      result = result.filter(client => {
        return sortCriteria.every(criterion => {
          switch (criterion.field) {
            case 'createdAt':
              if (criterion.dateFrom || criterion.dateTo) {
                const clientDate = new Date(client.createdAt);
                const fromDate = criterion.dateFrom ? new Date(criterion.dateFrom) : null;
                const toDate = criterion.dateTo ? new Date(criterion.dateTo) : null;
                
                if (fromDate && clientDate < fromDate) return false;
                if (toDate && clientDate > toDate) return false;
              }
              return true;

            case 'updatedAt':
              if (criterion.selectedValue) {
                return client.updatedBy === criterion.selectedValue;
              }
              return true;

            case 'id':
              if (criterion.inputValue) {
                return client.id.toString().includes(criterion.inputValue.toString());
              }
              return true;

            default:
              return true;
          }
        });
      });

      // 4. Apply sorting based on criteria
      result = [...result].sort((a, b) => {
        for (const criterion of sortCriteria) {
          if ((criterion.field === 'createdAt' && (criterion.dateFrom || criterion.dateTo)) ||
              (criterion.field === 'updatedAt' && criterion.selectedValue) ||
              (criterion.field === 'id' && criterion.inputValue)) {
            continue;
          }

          let aValue = a[criterion.field];
          let bValue = b[criterion.field];

          if (criterion.field === 'createdAt' || criterion.field === 'updatedAt') {
            aValue = new Date(aValue);
            bValue = new Date(bValue);
          } else if (typeof aValue === 'string') {
            aValue = aValue.toLowerCase();
            bValue = bValue.toLowerCase();
          }

          let comparison = 0;
          if (aValue < bValue) comparison = -1;
          if (aValue > bValue) comparison = 1;

          if (comparison !== 0) {
            return criterion.direction === 'desc' ? -comparison : comparison;
          }
        }
        return 0;
      });
    }
    // 5. Apply single column sort if no multi-sort criteria
    else if (sortConfig.field) {
      result = [...result].sort((a, b) => {
        let aValue = a[sortConfig.field];
        let bValue = b[sortConfig.field];

        if (sortConfig.field === 'createdAt' || sortConfig.field === 'updatedAt') {
          aValue = new Date(aValue);
          bValue = new Date(bValue);
        } else if (typeof aValue === 'string') {
          aValue = aValue.toLowerCase();
          bValue = bValue.toLowerCase();
        }

        let comparison = 0;
        if (aValue < bValue) comparison = -1;
        if (aValue > bValue) comparison = 1;

        return sortConfig.direction === 'desc' ? -comparison : comparison;
      });
    }
    
    return result;
  }, [clients, activeTab, searchQuery, sortCriteria, sortConfig]);

  // Pagination calculations
  const totalPages = Math.ceil(processedClients.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentPageClients = processedClients.slice(startIndex, endIndex);

  // Reset to first page when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery, sortCriteria, sortConfig]);

  // Pagination functions
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (newItemsPerPage) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1); // Reset to first page
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxVisiblePages = 5;
    
    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      const startPage = Math.max(1, currentPage - 2);
      const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
      
      if (startPage > 1) {
        pageNumbers.push(1);
        if (startPage > 2) pageNumbers.push('...');
      }
      
      for (let i = startPage; i <= endPage; i++) {
        pageNumbers.push(i);
      }
      
      if (endPage < totalPages) {
        if (endPage < totalPages - 1) pageNumbers.push('...');
        pageNumbers.push(totalPages);
      }
    }
    
    return pageNumbers;
  };

  // Other handlers (same as before)
  const handleSearchToggle = () => {
    setIsSearchOpen(!isSearchOpen);
    if (isSearchOpen) {
      setSearchQuery('');
    }
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleSearchClear = () => {
    setSearchQuery('');
    setIsSearchOpen(false);
  };

  const handleColumnSort = (field, direction) => {
    setSortConfig({ field, direction });
    setSortCriteria([]);
  };

  const handleSortModalClick = () => {
    setShowSortModal(true);
  };

  const handleSortCriteriaApplied = (newCriteria) => {
    setSortCriteria(newCriteria);
    setSortConfig({ field: null, direction: null });
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getSortDirection = (field) => {
    return sortConfig.field === field ? sortConfig.direction : null;
  };

  const getFiltersSummary = () => {
    const filters = [];
    
    sortCriteria.forEach(criterion => {
      switch (criterion.field) {
        case 'createdAt':
          if (criterion.dateFrom || criterion.dateTo) {
            filters.push(`Created: ${criterion.dateFrom || 'Any'} to ${criterion.dateTo || 'Any'}`);
          }
          break;
        case 'updatedAt':
          if (criterion.selectedValue) {
            filters.push(`Updated by: ${criterion.selectedValue}`);
          }
          break;
        case 'id':
          if (criterion.inputValue) {
            filters.push(`ID contains: ${criterion.inputValue}`);
          }
          break;
      }
    });

    return filters;
  };

  const appliedFilters = getFiltersSummary();

  return (
    <div className="p-6 bg-white">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Clients</h1>
        <button className="bg-black text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-800 transition-colors">
          <PlusIcon className="w-4 h-4" />
          Add Client
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-8 mb-6 border-b border-gray-200">
        {['All', 'Individual', 'Company'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-3 px-1 relative ${
              activeTab === tab
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab}
          </button>
        ))}
        
        <div className="ml-auto flex items-center gap-4">
          {/* Search Section */}
          <div className="flex items-center gap-2">
            {isSearchOpen ? (
              <div className="flex items-center bg-white border border-gray-300 rounded-lg px-3 py-2 shadow-sm">
                <MagnifyingGlassIcon className="w-4 h-4 text-gray-400 mr-2" />
                <input
                  type="text"
                  placeholder="Search clients..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                  className="outline-none text-sm w-64 placeholder-gray-400"
                  autoFocus
                />
                <button
                  onClick={handleSearchClear}
                  className="ml-2 p-1 hover:bg-gray-100 rounded"
                >
                  <XMarkIcon className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                </button>
              </div>
            ) : (
              <button 
                onClick={handleSearchToggle}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <MagnifyingGlassIcon className="w-5 h-5 text-gray-400" />
              </button>
            )}
          </div>

          <div className="relative">
            
            <button className="p-2 hover:bg-gray-100 rounded-lg">
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5-5-5h5z" />
              </svg>
            </button>
          </div>
            <div className="relative">
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
              {appliedFilters.length || '0'}
            </span>
          <button 
            onClick={handleSortModalClick}
            className={`p-2 hover:bg-gray-100 rounded-lg ${sortCriteria.length > 0 ? 'bg-blue-50' : ''}`}
          >
            <FunnelIcon className={`w-5 h-5 ${sortCriteria.length > 0 ? 'text-blue-600' : 'text-gray-400'}`} />
          </button>
          </div>
        </div>
      </div>

      {/* Applied Filters Info */}
      {(searchQuery.trim() || appliedFilters.length > 0) && (
        <div className="mb-4 space-y-2">
          {searchQuery.trim() && (
            <div className="text-sm text-gray-600">
              Showing {processedClients.length} result{processedClients.length !== 1 ? 's' : ''} for "{searchQuery}"
            </div>
          )}
          {appliedFilters.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <span className="text-sm text-gray-600">Filters applied:</span>
              {appliedFilters.map((filter, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2 py-1 rounded-md bg-blue-100 text-blue-800 text-xs font-medium"
                >
                  {filter}
                </span>
              ))}
            </div>
          )}
          {processedClients.length === 0 && (
            <span className="block text-sm text-gray-500">No clients found matching your criteria.</span>
          )}
        </div>
      )}

      {/* Results Summary */}
      <div className="flex items-center justify-between mb-4">
        <div className="text-sm text-gray-600">
          Showing {startIndex + 1} to {Math.min(endIndex, processedClients.length)} of {processedClients.length} clients
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Show:</span>
          <select
            value={itemsPerPage}
            onChange={(e) => handleItemsPerPageChange(Number(e.target.value))}
            className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
          <span className="text-sm text-gray-600">per page</span>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden border border-gray-200 rounded-lg">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left">
                <input type="checkbox" className="rounded border-gray-300" />
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <div className="flex items-center gap-2">
                  Client ID
                  <div className="flex flex-col">
                    <ChevronUpIcon 
                      className={`w-3 h-3 cursor-pointer ${
                        getSortDirection('id') === 'asc' 
                          ? 'text-blue-600' 
                          : 'text-gray-400 hover:text-gray-600'
                      }`}
                      onClick={() => handleColumnSort('id', 'asc')}
                    />
                    <ChevronDownIcon 
                      className={`w-3 h-3 cursor-pointer -mt-1 ${
                        getSortDirection('id') === 'desc' 
                          ? 'text-blue-600' 
                          : 'text-gray-400 hover:text-gray-600'
                      }`}
                      onClick={() => handleColumnSort('id', 'desc')}
                    />
                  </div>
                </div>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <div className="flex items-center gap-2">
                  Client Name
                  <div className="flex flex-col">
                    <ChevronUpIcon 
                      className={`w-3 h-3 cursor-pointer ${
                        getSortDirection('name') === 'asc' 
                          ? 'text-blue-600' 
                          : 'text-gray-400 hover:text-gray-600'
                      }`}
                      onClick={() => handleColumnSort('name', 'asc')}
                    />
                    <ChevronDownIcon 
                      className={`w-3 h-3 cursor-pointer -mt-1 ${
                        getSortDirection('name') === 'desc' 
                          ? 'text-blue-600' 
                          : 'text-gray-400 hover:text-gray-600'
                      }`}
                      onClick={() => handleColumnSort('name', 'desc')}
                    />
                  </div>
                </div>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Client Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <div className="flex items-center gap-2">
                  Created At
                  <div className="flex flex-col">
                    <ChevronUpIcon 
                      className={`w-3 h-3 cursor-pointer ${
                        getSortDirection('createdAt') === 'asc' 
                          ? 'text-blue-600' 
                          : 'text-gray-400 hover:text-gray-600'
                      }`}
                      onClick={() => handleColumnSort('createdAt', 'asc')}
                    />
                    <ChevronDownIcon 
                      className={`w-3 h-3 cursor-pointer -mt-1 ${
                        getSortDirection('createdAt') === 'desc' 
                          ? 'text-blue-600' 
                          : 'text-gray-400 hover:text-gray-600'
                      }`}
                      onClick={() => handleColumnSort('createdAt', 'desc')}
                    />
                  </div>
                </div>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Updated By
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {currentPageClients.map((client, index) => (
              <tr key={client.id} className={index % 2 === 1 ? 'bg-gray-50' : 'bg-white'}>
                <td className="px-6 py-4">
                  <input type="checkbox" className="rounded border-gray-300" />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600 font-medium">
                  {client.id}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {searchQuery.trim() ? (
                    <span dangerouslySetInnerHTML={{
                      __html: client.name.replace(
                        new RegExp(`(${searchQuery})`, 'gi'),
                        '<mark class="bg-yellow-200 px-1 rounded">$1</mark>'
                      )
                    }} />
                  ) : (
                    client.name
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {client.type}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {searchQuery.trim() ? (
                    <span dangerouslySetInnerHTML={{
                      __html: client.email.replace(
                        new RegExp(`(${searchQuery})`, 'gi'),
                        '<mark class="bg-yellow-200 px-1 rounded">$1</mark>'
                      )
                    }} />
                  ) : (
                    client.email
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className={`w-2 h-2 rounded-full mr-2 ${
                      client.status === 'active' ? 'bg-green-500' : 'bg-gray-400'
                    }`}></div>
                    <span className="text-sm text-gray-900 capitalize">{client.status}</span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatDate(client.createdAt)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {client.updatedBy}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-6">
          <div className="text-sm text-gray-600">
            Page {currentPage} of {totalPages}
          </div>
          
          <div className="flex items-center gap-2">
            {/* Previous Button */}
            <button
              onClick={handlePrevPage}
              disabled={currentPage === 1}
              className={`p-2 rounded-lg border ${
                currentPage === 1
                  ? 'text-gray-400 border-gray-200 cursor-not-allowed'
                  : 'text-gray-600 border-gray-300 hover:bg-gray-50'
              }`}
            >
              <ChevronLeftIcon className="w-4 h-4" />
            </button>

            {/* Page Numbers */}
            <div className="flex items-center gap-1">
              {getPageNumbers().map((pageNum, index) => (
                <button
                  key={index}
                  onClick={() => typeof pageNum === 'number' && handlePageChange(pageNum)}
                  disabled={pageNum === '...'}
                  className={`px-3 py-2 text-sm rounded-lg ${
                    pageNum === currentPage
                      ? 'bg-blue-600 text-white'
                      : pageNum === '...'
                      ? 'text-gray-400 cursor-default'
                      : 'text-gray-600 hover:bg-gray-50 border border-gray-300'
                  }`}
                >
                  {pageNum}
                </button>
              ))}
            </div>

            {/* Next Button */}
            <button
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className={`p-2 rounded-lg border ${
                currentPage === totalPages
                  ? 'text-gray-400 border-gray-200 cursor-not-allowed'
                  : 'text-gray-600 border-gray-300 hover:bg-gray-50'
              }`}
            >
              <ChevronRightIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Sort Modal */}
      {showSortModal && (
        <SortModal
          isOpen={showSortModal}
          onClose={() => setShowSortModal(false)}
          sortCriteria={sortCriteria}
          setSortCriteria={handleSortCriteriaApplied}
        />
      )}
    </div>
  );
};

export default ClientList;
