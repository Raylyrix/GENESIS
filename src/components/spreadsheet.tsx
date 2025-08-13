
"use client";

import { useState, useMemo } from 'react';
import { Bold, Italic, Underline, DollarSign, Percent, MoreVertical, Link as LinkIcon, BarChart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { ClientOnly } from './client-only';

const COLS = 26; // A-Z
const ROWS = 100;

type CellData = {
  value: string;
  isBold?: boolean;
  isItalic?: boolean;
  isUnderline?: boolean;
};

const initialData = Array.from({ length: ROWS }, () =>
  Array.from({ length: COLS }, (): CellData => ({ value: '' }))
);

// Sample Data
initialData[0][0] = { value: 'Company Name', isBold: true };
initialData[0][1] = { value: 'Contact Person', isBold: true };
initialData[0][2] = { value: 'Email', isBold: true };
initialData[0][3] = { value: 'Status', isBold: true };
initialData[0][4] = { value: 'Deal Value', isBold: true };

initialData[1][0] = { value: 'Innovate Inc.' };
initialData[1][1] = { value: 'Jane Doe' };
initialData[1][2] = { value: 'jane.doe@innovate.com' };
initialData[1][3] = { value: 'Lead' };
initialData[1][4] = { value: '50000' };

initialData[2][0] = { value: 'Future Systems' };
initialData[2][1] = { value: 'John Smith' };
initialData[2][2] = { value: 'john.smith@futuresys.co' };
initialData[2][3] = { value: 'Negotiation' };
initialData[2][4] = { value: '120000' };

function SpreadsheetToolbar({ selectedCell, data, formula, onFormulaChange, onStyleToggle, onFormulaBarFocus }) {
  const selectedCellStyle = useMemo(() => {
    if (!selectedCell) return {};
    return data[selectedCell.row][selectedCell.col] || {};
  }, [selectedCell, data]);

  return (
    <header className="p-2 border-b flex items-center gap-2 flex-wrap bg-background rounded-t-lg">
      <Button variant={selectedCellStyle?.isBold ? "secondary" : "ghost"} size="icon" onClick={() => onStyleToggle('isBold')}><Bold className="h-4 w-4" /></Button>
      <Button variant={selectedCellStyle?.isItalic ? "secondary" : "ghost"} size="icon" onClick={() => onStyleToggle('isItalic')}><Italic className="h-4 w-4" /></Button>
      <Button variant={selectedCellStyle?.isUnderline ? "secondary" : "ghost"} size="icon" onClick={() => onStyleToggle('isUnderline')}><Underline className="h-4 w-4" /></Button>
      <div className="w-px h-6 bg-border mx-2" />
      <Button variant="ghost" size="icon"><DollarSign className="h-4 w-4" /></Button>
      <Button variant="ghost" size="icon"><Percent className="h-4 w-4" /></Button>
      <div className="flex-1 px-2">
        <Input
          placeholder="fx"
          className="w-full bg-background"
          value={formula}
          onChange={onFormulaChange}
          onFocus={onFormulaBarFocus}
        />
      </div>
    </header>
  );
}

export function Spreadsheet() {
  const [data, setData] = useState<CellData[][]>(initialData);
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>({row: 0, col: 0});
  const [editingCell, setEditingCell] = useState<{ row: number; col: number } | null>(null);
  const [formula, setFormula] = useState('');
  const { toast } = useToast();

  useMemo(() => {
    if (selectedCell) {
        setFormula(data[selectedCell.row][selectedCell.col].value);
    }
  }, [selectedCell, data]);


  const handleCellChange = (row: number, col: number, value: string) => {
    const newData = data.map(r => r.map(c => ({...c})));
    newData[row][col].value = value;
    setData(newData);
  };

  const handleSelectCell = (row: number, col: number) => {
    if (editingCell?.row === row && editingCell?.col === col) return;
    setSelectedCell({ row, col });
    setFormula(data[row][col].value);
    setEditingCell(null);
  };
  
  const handleDoubleClick = (row: number, col: number) => {
    setSelectedCell({ row, col });
    setEditingCell({ row, col });
    setFormula(data[row][col].value);
  };

  const handleFormulaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormula(e.target.value);
    if (selectedCell) {
      handleCellChange(selectedCell.row, selectedCell.col, e.target.value);
    }
  };

  const getCellClassName = (cell: CellData) => {
    return cn(
      cell.isBold && 'font-bold',
      cell.isItalic && 'italic',
      cell.isUnderline && 'underline'
    );
  };
  
  const toggleStyle = (style: keyof Omit<CellData, 'value'>) => {
    if (!selectedCell) return;
    const { row, col } = selectedCell;
    const newData = data.map(r => r.map(c => ({...c})));
    newData[row][col][style] = !newData[row][col][style];
    setData(newData);
  };

  const getColumnName = (index: number) => String.fromCharCode(65 + index);
  
  const handleFormulaBarFocus = () => {
    if(selectedCell) {
        setEditingCell(selectedCell);
    }
  };

  const CellMenu = ({row, col}: {row: number, col: number}) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-6 w-6 ml-auto opacity-0 group-hover:opacity-100">
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onSelect={() => toast({title: "Data Enrichment (mock)", description:`Enriching data for ${data[row][col].value}`})}>
          <LinkIcon className="mr-2 h-4 w-4" />
          <span>Enrich with Web Data</span>
        </DropdownMenuItem>
         <DropdownMenuItem onSelect={() => toast({title: "Data Visualization (mock)", description:`Creating chart from column ${getColumnName(col)}`})}>
          <BarChart className="mr-2 h-4 w-4" />
          <span>Visualize Column</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div className="flex flex-col h-full bg-card shadow-sm p-4">
       <ClientOnly>
        <SpreadsheetToolbar
          selectedCell={selectedCell}
          data={data}
          formula={formula}
          onFormulaChange={handleFormulaChange}
          onStyleToggle={toggleStyle}
          onFormulaBarFocus={handleFormulaBarFocus}
        />
      </ClientOnly>
      <div className="flex-1 overflow-auto border-x border-b rounded-b-lg">
        <Table className="border-collapse">
          <TableHeader className="sticky top-0 bg-card z-10">
            <TableRow>
              <TableHead className="w-12 text-center sticky left-0 bg-card z-20 select-none">#</TableHead>
              {Array.from({ length: COLS }).map((_, colIndex) => (
                <TableHead key={colIndex} className="text-center select-none min-w-[150px]">
                  {getColumnName(colIndex)}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, rowIndex) => (
              <TableRow key={rowIndex}>
                <TableCell className="w-12 text-center font-semibold text-muted-foreground sticky left-0 bg-card z-10 select-none">{rowIndex + 1}</TableCell>
                {row.map((cell, colIndex) => {
                  const isSelected = selectedCell?.row === rowIndex && selectedCell?.col === colIndex;
                  const isEditing = editingCell?.row === rowIndex && editingCell?.col === colIndex;

                  return (
                    <TableCell
                      key={colIndex}
                      className={cn("p-0 border m-0 h-10 min-w-[150px] group", isSelected && 'ring-2 ring-primary ring-inset z-10')}
                      onClick={() => handleSelectCell(rowIndex, colIndex)}
                      onDoubleClick={() => handleDoubleClick(rowIndex, colIndex)}
                    >
                      {isEditing ? (
                        <Input
                          autoFocus
                          value={cell.value}
                          onChange={(e) => handleCellChange(rowIndex, colIndex, e.target.value)}
                          onBlur={() => setEditingCell(null)}
                          onKeyDown={(e) => { if(e.key === 'Enter') setEditingCell(null)}}
                          className={cn("w-full h-full p-2 border-0 ring-0 focus-visible:ring-0 bg-transparent", getCellClassName(cell))}
                        />
                      ) : (
                        <div className="flex items-center w-full h-full px-2">
                          <span className={cn("truncate", getCellClassName(cell))}>
                            {cell.value}
                          </span>
                          {cell.value && <CellMenu row={rowIndex} col={colIndex}/>}
                        </div>
                      )}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
