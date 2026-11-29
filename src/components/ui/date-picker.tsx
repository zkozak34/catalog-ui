"use client"

import * as React from "react"
import { CalendarIcon, XIcon } from "lucide-react"
import { tr } from "react-day-picker/locale"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

// "YYYY-MM-DD" <-> yerel Date (saat dilimi kayması olmasın diye UTC'ye çevrilmez)
const parse = (v: string | undefined): Date | undefined => {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return undefined
  const [y, m, d] = v.split("-").map(Number)
  return new Date(y, m - 1, d)
}
const pad = (n: number) => String(n).padStart(2, "0")
const format = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/** shadcn Popover + Calendar ile tarih seçici. Değer "YYYY-MM-DD" metnidir ("" = boş). */
export function DatePicker({
  id,
  value,
  onChange,
  placeholder = "Tarih seçin",
  clearable = false,
  className,
  "aria-invalid": invalid,
}: {
  id?: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  clearable?: boolean
  className?: string
  "aria-invalid"?: boolean
}) {
  const [open, setOpen] = React.useState(false)
  const date = parse(value)

  return (
    <div className="relative">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              id={id}
              type="button"
              variant="outline"
              aria-invalid={invalid}
              data-empty={!date}
              className={cn(
                "h-8 w-full justify-start rounded-lg px-2.5 text-left text-sm font-normal data-[empty=true]:text-muted-foreground",
                clearable && date && "pr-8",
                className
              )}
            />
          }
        >
          <CalendarIcon className="size-4 text-muted-foreground" />
          {date ? date.toLocaleDateString("tr-TR", { day: "2-digit", month: "long", year: "numeric" }) : placeholder}
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            locale={tr}
            weekStartsOn={1}
            selected={date}
            defaultMonth={date}
            onSelect={(d) => {
              if (d) onChange(format(d))
              setOpen(false)
            }}
          />
        </PopoverContent>
      </Popover>
      {clearable && date && (
        <button
          type="button"
          aria-label="Tarihi temizle"
          onClick={() => onChange("")}
          className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
        >
          <XIcon className="size-4" />
        </button>
      )}
    </div>
  )
}
