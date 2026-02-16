'use client'

import { useState } from 'react'
import { ArrowUpDown, Trash2, Check, X } from 'lucide-react'

interface DataTableProps {
  data: any[]
  headers: string[]
  onDataChange: (newData: any[]) => void
  onDeleteRow: (id: number) => void
  sortBy: string
  sortOrder: 'asc' | 'desc'
  onSort: (column: string) => void
}

export default function DataTable({ 
  data, 
  headers, 
  onDataChange, 
  onDeleteRow,
  sortBy,
  sortOrder,
  onSort
}: DataTableProps) {
  const [editingCell, setEditingCell] = useState<{rowIndex: number, column: string} | null>(null)
  const [editValue, setEditValue] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const startEdit = (rowIndex: number, column: string, value: any) => {
    setEditingCell({ rowIndex, column })
    setEditValue(String(value))
    setErrors({})
  }

  const validateCell = (column: string, value: string): boolean => {
    if (column === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(value)) {
        setErrors({ [column]: 'Invalid email format' })
        return false
      }
    }
    if (column === 'salary' || column === 'performance') {
      if (isNaN(Number(value))) {
        setErrors({ [column]: 'Must be a number' })
        return false
      }
    }
    if (column === 'name' && value.trim() === '') {
      setErrors({ [column]: 'Name is required' })
      return false
    }
    return true
  }

  const saveEdit = () => {
    if (!editingCell) return
    
    if (!validateCell(editingCell.column, editValue)) {
      return
    }

    const newData = [...data]
    newData[editingCell.rowIndex] = {
      ...newData[editingCell.rowIndex],
      [editingCell.column]: editingCell.column === 'salary' || editingCell.column === 'performance' 
        ? Number(editValue) 
        : editValue
    }
    onDataChange(newData)
    setEditingCell(null)
    setErrors({})
  }

  const cancelEdit = () => {
    setEditingCell(null)
    setErrors({})
  }

  const formatValue = (value: any, column: string) => {
    if (column === 'salary') {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)
    }
    if (column === 'performance') {
      return value.toFixed(1)
    }
    return value
  }

  return (
    <div className="overflow-x-auto border-4 border-black bg-white dark:bg-[#1a1a1a] shadow-[8px_8px_0_0_#000]">
      <table className="w-full text-sm">
        <thead className="bg-black text-white">
          <tr>
            {headers.map((header) => (
              <th 
                key={header}
                className="px-4 py-3 text-left font-bold uppercase tracking-wider cursor-pointer hover:bg-gray-800 transition-colors"
                onClick={() => onSort(header)}
              >
                <div className="flex items-center gap-2">
                  {header}
                  <ArrowUpDown size={14} className={sortBy === header ? 'text-[#FF6B6B]' : 'text-gray-400'} />
                </div>
              </th>
            ))}
            <th className="px-4 py-3 text-left font-bold uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y-2 divide-black dark:divide-gray-700">
          {data.map((row, rowIndex) => (
            <tr 
              key={row.id || rowIndex} 
              className="hover:bg-[#FFFEF0] dark:hover:bg-[#2a2a2a] transition-colors group"
            >
              {headers.map((header) => (
                <td 
                  key={`${rowIndex}-${header}`}
                  className="px-4 py-3 border-r-2 border-black dark:border-gray-700 last:border-r-0"
                >
                  {editingCell?.rowIndex === rowIndex && editingCell?.column === header ? (
                    <div className="flex flex-col gap-1">
                      <input
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveEdit()
                          if (e.key === 'Escape') cancelEdit()
                        }}
                        className={`w-full px-2 py-1 border-2 ${errors[header] ? 'border-red-500' : 'border-[#FF6B6B]'} outline-none font-mono text-sm bg-white dark:bg-[#1a1a1a]`}
                        autoFocus
                      />
                      {errors[header] && (
                        <span className="text-xs text-red-600 font-medium">{errors[header]}</span>
                      )}
                      <div className="flex gap-1 mt-1">
                        <button onClick={saveEdit} className="p-1 hover:bg-green-100 dark:hover:bg-green-900 text-green-600">
                          <Check size={14} />
                        </button>
                        <button onClick={cancelEdit} className="p-1 hover:bg-red-100 dark:hover:bg-red-900 text-red-600">
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div 
                      onClick={() => startEdit(rowIndex, header, row[header])}
                      className="cursor-pointer min-h-[24px] font-mono tabular-nums"
                    >
                      {formatValue(row[header], header)}
                    </div>
                  )}
                </td>
              ))}
              <td className="px-4 py-3">
                <button
                  onClick={() => onDeleteRow(row.id || rowIndex)}
                  className="p-2 hover:bg-red-100 dark:hover:bg-red-900 text-red-600 border-2 border-transparent hover:border-red-600 transition-all opacity-0 group-hover:opacity-100"
                  title="Delete row"
                >
                  <Trash2 size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}