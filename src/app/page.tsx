'use client'

import { useState, useEffect } from 'react'
import { FileText, Download, Moon, Sun, Settings, Home, BarChart3, Search, ArrowUpDown } from 'lucide-react'
import FileDropzone from '@/components/FileDropzone'
import DataTable from '@/components/DataTable'
import Toast from '@/components/Toast'
import * as XLSX from 'xlsx'
import * as yaml from 'js-yaml'
import { downloadFile } from '@/lib/utils'

const initialData = [
  { id: 1, name: 'Sarah Chen', email: 'sarah.chen@techcorp.com', department: 'Engineering', salary: 125000, joinDate: '2022-03-15', status: 'Active', performance: 4.8 },
  { id: 2, name: 'Marcus Johnson', email: 'marcus.j@techcorp.com', department: 'Sales', salary: 95000, joinDate: '2021-07-22', status: 'Active', performance: 4.5 },
  { id: 3, name: 'Emily Rodriguez', email: 'emily.r@techcorp.com', department: 'Marketing', salary: 88000, joinDate: '2023-01-10', status: 'Active', performance: 4.2 },
  { id: 4, name: 'David Kim', email: 'david.kim@techcorp.com', department: 'Engineering', salary: 132000, joinDate: '2020-11-05', status: 'Active', performance: 4.9 },
  { id: 5, name: 'Lisa Thompson', email: 'lisa.t@techcorp.com', department: 'HR', salary: 78000, joinDate: '2021-04-18', status: 'On Leave', performance: 4.0 },
  { id: 6, name: 'James Wilson', email: 'james.w@techcorp.com', department: 'Product', salary: 115000, joinDate: '2022-08-30', status: 'Active', performance: 4.6 },
  { id: 7, name: 'Anna Martinez', email: 'anna.m@techcorp.com', department: 'Engineering', salary: 128000, joinDate: '2021-12-12', status: 'Active', performance: 4.7 },
  { id: 8, name: 'Robert Brown', email: 'rob.brown@techcorp.com', department: 'Sales', salary: 92000, joinDate: '2023-03-25', status: 'Terminated', performance: 3.2 },
  { id: 9, name: 'Jennifer Lee', email: 'jen.lee@techcorp.com', department: 'Design', salary: 105000, joinDate: '2022-05-14', status: 'Active', performance: 4.4 },
  { id: 10, name: 'Michael Davis', email: 'mike.d@techcorp.com', department: 'Engineering', salary: 135000, joinDate: '2020-09-01', status: 'Active', performance: 4.8 },
  { id: 11, name: 'Sophia Garcia', email: 'sophia.g@techcorp.com', department: 'Marketing', salary: 91000, joinDate: '2023-06-08', status: 'Active', performance: 4.3 },
  { id: 12, name: 'William Taylor', email: 'will.t@techcorp.com', department: 'Finance', salary: 110000, joinDate: '2021-02-28', status: 'Active', performance: 4.5 },
  { id: 13, name: 'Olivia Anderson', email: 'olivia.a@techcorp.com', department: 'Product', salary: 118000, joinDate: '2022-10-15', status: 'On Leave', performance: 4.1 },
  { id: 14, name: 'Daniel Martinez', email: 'dan.m@techcorp.com', department: 'Engineering', salary: 140000, joinDate: '2020-06-20', status: 'Active', performance: 4.9 },
  { id: 15, name: 'Emma White', email: 'emma.w@techcorp.com', department: 'HR', salary: 82000, joinDate: '2023-08-01', status: 'Active', performance: 4.2 }
]

export default function Home() {
  const [activeTab, setActiveTab] = useState('home')
  const [csvData, setCsvData] = useState<any[]>([])
  const [headers, setHeaders] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('name')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null)
  const [darkMode, setDarkMode] = useState(false)
  const [userName, setUserName] = useState('Data Analyst')
  const [deletingIds, setDeletingIds] = useState<Set<number>>(new Set())
  const [hasLoaded, setHasLoaded] = useState(false)

  useEffect(() => {
    const savedData = localStorage.getItem('csvData')
    const savedHeaders = localStorage.getItem('csvHeaders')
    const savedDarkMode = localStorage.getItem('darkMode')
    const savedUserName = localStorage.getItem('userName')
    
    if (savedData && savedHeaders) {
      try {
        setCsvData(JSON.parse(savedData))
        setHeaders(JSON.parse(savedHeaders))
      } catch (e) {
        console.error('Failed to parse saved data')
      }
    } else {
      setCsvData(initialData)
      setHeaders(Object.keys(initialData[0]))
    }
    
    if (savedDarkMode) {
      setDarkMode(savedDarkMode === 'true')
    }
    if (savedUserName) {
      setUserName(savedUserName)
    }
    
    setTimeout(() => {
      setLoading(false)
      setHasLoaded(true)
    }, 800)
  }, [])

  useEffect(() => {
    if (hasLoaded) {
      localStorage.setItem('csvData', JSON.stringify(csvData))
      localStorage.setItem('csvHeaders', JSON.stringify(headers))
    }
  }, [csvData, headers, hasLoaded])

  useEffect(() => {
    localStorage.setItem('darkMode', String(darkMode))
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type })
  }

  const handleFileLoaded = (data: any[], fileHeaders: string[]) => {
    setCsvData(data)
    setHeaders(fileHeaders)
    showToast('CSV loaded successfully', 'success')
  }

  const handleFileError = (message: string) => {
    showToast(message, 'error')
  }

  const handleDeleteRow = (id: number) => {
    setDeletingIds(prev => new Set(prev).add(id))
    setTimeout(() => {
      setCsvData(prev => prev.filter(row => row.id !== id))
      setDeletingIds(prev => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
      showToast('Row deleted', 'success')
    }, 300)
  }

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(column)
      setSortOrder('asc')
    }
  }

  const filteredAndSortedData = csvData
    .filter(row => {
      if (!searchQuery) return true
      return Object.values(row).some(val => 
        String(val).toLowerCase().includes(searchQuery.toLowerCase())
      )
    })
    .sort((a, b) => {
      const aVal = a[sortBy]
      const bVal = b[sortBy]
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortOrder === 'asc' ? aVal - bVal : bVal - aVal
      }
      return sortOrder === 'asc' 
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal))
    })
    .filter(row => !deletingIds.has(row.id))

  const handleExportJSON = () => {
    const content = JSON.stringify(csvData, null, 2)
    downloadFile(content, 'export.json', 'application/json')
    showToast('Exported to JSON', 'success')
  }

  const handleExportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(csvData)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Data')
    XLSX.writeFile(wb, 'export.xlsx')
    showToast('Exported to Excel', 'success')
  }

  const handleExportYAML = () => {
    const content = yaml.dump(csvData)
    downloadFile(content, 'export.yaml', 'text/yaml')
    showToast('Exported to YAML', 'success')
  }

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault()
    localStorage.setItem('userName', userName)
    showToast('Settings saved', 'success')
  }

  const stats = {
    total: csvData.length,
    active: csvData.filter(r => r.status === 'Active').length,
    avgSalary: csvData.reduce((acc, r) => acc + (r.salary || 0), 0) / csvData.length || 0,
    departments: [...new Set(csvData.map(r => r.department))].length
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFFEF0] dark:bg-[#0a0a0a] p-8">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="h-12 w-48 skeleton rounded" />
          <div className="h-64 skeleton rounded border-4 border-black" />
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 skeleton rounded" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#FFFEF0] dark:bg-[#0a0a0a] transition-colors duration-150">
      <nav className="sticky top-0 z-40 bg-white dark:bg-[#1a1a1a] border-b-4 border-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <FileText className="text-[#FF6B6B]" size={28} />
              <span className="font-bold text-xl tracking-tight uppercase">CSV Studio</span>
            </div>
            
            <div className="flex items-center gap-1">
              {[
                { id: 'home', label: 'Home', icon: Home },
                { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
                { id: 'settings', label: 'Settings', icon: Settings }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 font-medium text-sm transition-all ${
                    activeTab === tab.id 
                      ? 'bg-[#FF6B6B]/10 text-[#FF6B6B]' 
                      : 'text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white'
                  }`}
                >
                  <tab.icon size={18} />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'home' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h1 className="text-2xl font-bold tracking-tight">Data Editor</h1>
              <div className="flex gap-2">
                <button
                  onClick={handleExportJSON}
                  className="flex items-center gap-2 bg-white dark:bg-[#1a1a1a] border-4 border-black px-4 py-2 font-bold text-sm uppercase shadow-[4px_4px_0_0_#000] hover:translate-x-1 hover:-translate-y-1 active:shadow-none active:translate-x-0 active:translate-y-0 transition-all"
                >
                  <Download size={16} />
                  JSON
                </button>
                <button
                  onClick={handleExportExcel}
                  className="flex items-center gap-2 bg-[#FF6B6B] border-4 border-black px-4 py-2 font-bold text-sm uppercase shadow-[4px_4px_0_0_#000] hover:translate-x-1 hover:-translate-y-1 active:shadow-none active:translate-x-0 active:translate-y-0 transition-all"
                >
                  <Download size={16} />
                  Excel
                </button>
                <button
                  onClick={handleExportYAML}
                  className="flex items-center gap-2 bg-white dark:bg-[#1a1a1a] border-4 border-black px-4 py-2 font-bold text-sm uppercase shadow-[4px_4px_0_0_#000] hover:translate-x-1 hover:-translate-y-1 active:shadow-none active:translate-x-0 active:translate-y-0 transition-all"
                >
                  <Download size={16} />
                  YAML
                </button>
              </div>
            </div>

            <FileDropzone onDataLoaded={handleFileLoaded} onError={handleFileError} />

            {csvData.length === 0 ? (
              <div className="text-center py-16 border-4 border-dashed border-gray-300 dark:border-gray-700 rounded-lg">
                <FileText size={48} className="mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">No data loaded</h3>
                <p className="text-gray-500 mt-2">Upload a CSV file above to get started</p>
              </div>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-[#1a1a1a] p-4 border-4 border-black shadow-[4px_4px_0_0_#000]">
                  <div className="relative w-full sm:w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="text"
                      placeholder="Search all columns..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border-2 border-black dark:border-gray-700 bg-transparent focus:border-[#FF6B6B] focus:outline-none transition-colors"
                    />
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <span>{filteredAndSortedData.length} rows</span>
                    <span>•</span>
                    <span>{headers.length} columns</span>
                  </div>
                </div>

                <DataTable 
                  data={filteredAndSortedData}
                  headers={headers}
                  onDataChange={setCsvData}
                  onDeleteRow={handleDeleteRow}
                  sortBy={sortBy}
                  sortOrder={sortOrder}
                  onSort={handleSort}
                />
              </>
            )}
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <h1 className="text-2xl font-bold tracking-tight">Analytics Dashboard</h1>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white dark:bg-[#1a1a1a] border-4 border-black p-6 shadow-[8px_8px_0_0_#000]">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">Total Records</p>
                <p className="text-3xl font-bold mt-2 tabular-nums">{stats.total}</p>
              </div>
              <div className="bg-white dark:bg-[#1a1a1a] border-4 border-black p-6 shadow-[8px_8px_0_0_#000]">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">Active Employees</p>
                <p className="text-3xl font-bold mt-2 text-green-600 tabular-nums">{stats.active}</p>
              </div>
              <div className="bg-white dark:bg-[#1a1a1a] border-4 border-black p-6 shadow-[8px_8px_0_0_#000]">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">Avg Salary</p>
                <p className="text-3xl font-bold mt-2 tabular-nums">
                  ${Math.round(stats.avgSalary / 1000)}k
                </p>
              </div>
              <div className="bg-white dark:bg-[#1a1a1a] border-4 border-black p-6 shadow-[8px_8px_0_0_#000]">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">Departments</p>
                <p className="text-3xl font-bold mt-2 tabular-nums">{stats.departments}</p>
              </div>
            </div>

            <div className="bg-white dark:bg-[#1a1a1a] border-4 border-black p-6 shadow-[8px_8px_0_0_#000]">
              <h3 className="font-bold text-lg mb-4 uppercase tracking-wide">Department Breakdown</h3>
              <div className="space-y-3">
                {['Engineering', 'Sales', 'Marketing', 'HR', 'Product', 'Design', 'Finance'].map(dept => {
                  const count = csvData.filter(r => r.department === dept).length
                  const percentage = stats.total > 0 ? (count / stats.total) * 100 : 0
                  return (
                    <div key={dept} className="flex items-center gap-4">
                      <span className="w-24 font-medium text-sm">{dept}</span>
                      <div className="flex-1 h-8 bg-gray-100 dark:bg-gray-800 border-2 border-black relative">
                        <div 
                          className="h-full bg-[#FF6B6B] transition-all duration-300"
                          style={{ width: `${percentage}%` }}
                        />
                        <span className="absolute inset-0 flex items-center justify-center text-xs font-bold">
                          {count} ({percentage.toFixed(0)}%)
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl animate-in fade-in duration-150">
            <h1 className="text-2xl font-bold tracking-tight mb-6">Settings</h1>
            
            <form onSubmit={handleSaveSettings} className="space-y-6">
              <div className="bg-white dark:bg-[#1a1a1a] border-4 border-black p-6 shadow-[8px_8px_0_0_#000] space-y-6">
                <div>
                  <label className="block text-sm font-bold uppercase tracking-wider mb-2">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="w-full px-4 py-2 border-2 border-black dark:border-gray-700 bg-transparent focus:border-[#FF6B6B] focus:outline-none transition-colors"
                    placeholder="e.g., John Doe"
                  />
                </div>

                <div className="flex items-center justify-between py-4 border-t-2 border-gray-200 dark:border-gray-800">
                  <div>
                    <label className="block text-sm font-bold uppercase tracking-wider">Dark Mode</label>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Toggle between light and dark theme</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDarkMode(!darkMode)}
                    className={`relative inline-flex h-8 w-14 items-center border-2 border-black transition-colors ${
                      darkMode ? 'bg-[#FF6B6B]' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`inline-block h-6 w-6 transform bg-white border-2 border-black transition-transform ${
                        darkMode ? 'translate-x-7' : 'translate-x-0'
                      }`}
                    >
                      {darkMode ? <Moon size={14} className="m-auto mt-0.5" /> : <Sun size={14} className="m-auto mt-0.5" />}
                    </span>
                  </button>
                </div>

                <div className="flex items-center justify-between py-4 border-t-2 border-gray-200 dark:border-gray-800">
                  <div>
                    <label className="block text-sm font-bold uppercase tracking-wider">Export All Data</label>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Copy current dataset to clipboard as JSON</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(JSON.stringify(csvData, null, 2))
                      showToast('Copied to clipboard', 'success')
                    }}
                    className="flex items-center gap-2 bg-white dark:bg-[#1a1a1a] border-4 border-black px-4 py-2 font-bold text-sm uppercase shadow-[4px_4px_0_0_#000] hover:translate-x-1 hover:-translate-y-1 active:shadow-none active:translate-x-0 active:translate-y-0 transition-all"
                  >
                    <Download size={16} />
                    Copy JSON
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="bg-[#FF6B6B] border-4 border-black px-8 py-3 font-bold uppercase shadow-[4px_4px_0_0_#000] hover:translate-x-1 hover:-translate-y-1 active:shadow-none active:translate-x-0 active:translate-y-0 transition-all"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}
    </div>
  )
}