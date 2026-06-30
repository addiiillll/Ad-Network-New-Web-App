"use client"

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Check, ChevronDown, Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Category {
  id: string
  name: string
  slug: string
  description?: string
}

interface CategorySelectorProps {
  selectedCategories: string[]
  onChange: (categories: string[]) => void
  multiple?: boolean
  placeholder?: string
  className?: string
}

export function CategorySelector({ 
  selectedCategories, 
  onChange, 
  multiple = true, 
  placeholder = "Select categories...",
  className 
}: CategorySelectorProps) {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/categories?limit=100')
      if (response.ok) {
        const data = await response.json()
        setCategories(data.categories || [])
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSelect = (categoryId: string) => {
    if (multiple) {
      if (selectedCategories.includes(categoryId)) {
        onChange(selectedCategories.filter(id => id !== categoryId))
      } else {
        onChange([...selectedCategories, categoryId])
      }
    } else {
      onChange(selectedCategories.includes(categoryId) ? [] : [categoryId])
      setOpen(false)
    }
  }

  const removeCategory = (categoryId: string) => {
    onChange(selectedCategories.filter(id => id !== categoryId))
  }

  const getSelectedCategoryNames = () => {
    return categories
      .filter(cat => selectedCategories.includes(cat.id))
      .map(cat => cat.name)
  }

  const selectedNames = getSelectedCategoryNames()

  return (
    <div className={cn("space-y-2", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="h-12 w-full justify-between rounded-xl border-border/70 bg-background/40 px-4 text-left font-normal backdrop-blur"
          >
            <div className="flex items-center gap-1 flex-1 min-w-0">
              {selectedNames.length === 0 ? (
                <span className="text-muted-text">{placeholder}</span>
              ) : multiple && selectedNames.length > 2 ? (
                <span className="text-primary-text">{selectedNames.length} categories selected</span>
              ) : (
                <span className="truncate text-primary-text">{selectedNames.join(", ")}</span>
              )}
            </div>
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[var(--radix-popover-trigger-width)] rounded-xl p-0" align="start">
          <Command>
            <CommandInput placeholder="Search categories..." className="h-9" />
            <CommandEmpty>No categories found.</CommandEmpty>
            <CommandGroup>
              <CommandList>
                <ScrollArea className="h-60">
                  {loading ? (
                    <div className="py-6 text-center text-sm text-muted-foreground">
                      Loading categories...
                    </div>
                  ) : (
                    categories.map((category) => (
                      <CommandItem
                        key={category.id}
                        value={category.name}
                        onSelect={() => handleSelect(category.id)}
                        className="flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2">
                          <Check
                            className={cn(
                              "h-4 w-4 text-brand",
                              selectedCategories.includes(category.id)
                                ? "opacity-100"
                                : "opacity-0"
                            )}
                          />
                          <div>
                            <div className="font-medium">{category.name}</div>
                            {category.description && (
                              <div className="text-xs text-muted-foreground">
                                {category.description}
                              </div>
                            )}
                          </div>
                        </div>
                      </CommandItem>
                    ))
                  )}
                </ScrollArea>
              </CommandList>
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>
      
      {/* Selected categories as badges */}
      {multiple && selectedNames.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {categories
            .filter(cat => selectedCategories.includes(cat.id))
            .map((category) => (
              <Badge
                key={category.id}
                variant="secondary"
                className="text-xs px-2 py-1 flex items-center gap-1"
              >
                {category.name}
                <X
                  className="h-3 w-3 cursor-pointer hover:text-destructive"
                  onClick={() => removeCategory(category.id)}
                />
              </Badge>
            ))
          }
        </div>
      )}
    </div>
  )
}