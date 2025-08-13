
"use client";

import { useState, useMemo } from 'react';
import { 
    Bold, Italic, Underline, DollarSign, Percent, MoreVertical, Link as LinkIcon, 
    BarChart, Strikethrough, PaintBucket, Minus, Plus, Printer, Undo, Redo, 
    Paintbrush, Sigma, Search, MessageSquare, Video, Clock, Star, Pilcrow,
    ChevronDown, ChevronUp, ChevronsUpDown, AlignLeft, AlignCenter, AlignRight,
    WrapText, AlignVerticalJustifyStart, AlignVerticalJustifyCenter, AlignVerticalJustifyEnd,
    ArrowUp, ArrowDown, Merge, Filter, Palette, MinusSquare, PanelBottom, PlusSquare,
    Users, Shield, Link2, Copy
} from 'lucide-react';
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
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { 
    Menubar, MenubarContent, MenubarItem, MenubarMenu, 
    MenubarSeparator, MenubarTrigger 
} from '@/components/ui/menubar';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@/components/ui/select"
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { ClientOnly } from './client-only';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from './ui/separator';

const COLS = 26; // A-Z
const ROWS = 100;

type CellData = {
  value: string;
  isBold?: boolean;
  isItalic?: boolean;
  isUnderline?: boolean;
  isStrikethrough?: boolean;
};

const initialData = Array.from({ length: ROWS }, () =>
  Array.from({ length: COLS }, (): CellData => ({ value: '' }))
);

// Sample Data
initialData[0][0] = { value: "Type '=AI' to insert a Gemini prompt in any cell" };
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

function ShareDialog() {
  const { toast } = useToast();

  const copyLink = () => {
    toast({ title: "Link Copied", description: "Sharing link has been copied to your clipboard."});
  }

  const sendInvite = () => {
    toast({ title: "Invite Sent (Mock)", description: "Your invitation has been sent."});
  }

  return (
    <DialogContent className="sm:max-w-[600px]">
      <DialogHeader>
        <DialogTitle>Share Spreadsheet</DialogTitle>
        <DialogDescription>
          Invite collaborators or create a shareable link.
        </DialogDescription>
      </DialogHeader>
      <div className="space-y-4 py-4">
        <div className="flex items-center space-x-2">
          <Input id="email" placeholder="Enter email addresses..." className="flex-1" />
          <Button type="submit" onClick={sendInvite}>Send Invite</Button>
        </div>
        <Separator />
        <div className="space-y-2">
          <h4 className="text-sm font-medium">People with access</h4>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" />
                <AvatarFallback>CN</AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium">You</p>
                <p className="text-xs text-muted-foreground">user@cognito.app</p>
              </div>
            </div>
            <span className="text-sm text-muted-foreground">Owner</span>
          </div>
        </div>
        <Separator />
        <div className="space-y-2">
          <h4 className="text-sm font-medium">General access</h4>
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
                <Link2 className="w-5 h-5 text-muted-foreground" />
            </div>
            <div>
              <Select defaultValue='viewer'>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="viewer">Viewer</SelectItem>
                  <SelectItem value="commenter">Commenter</SelectItem>
                  <SelectItem value="editor">Editor</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">Anyone with the link can view.</p>
            </div>
          </div>
        </div>
      </div>
      <div className="flex justify-end">
          <Button variant="outline" onClick={copyLink}>
            <Copy className="mr-2 h-4 w-4" />
            Copy link
          </Button>
      </div>
    </DialogContent>
  );
}


function SpreadsheetToolbar({ selectedCell, data, formula, onFormulaChange, onStyleToggle, onFormulaBarFocus }) {
  const selectedCellStyle = useMemo(() => {
    if (!selectedCell) return {};
    return data[selectedCell.row][selectedCell.col] || {};
  }, [selectedCell, data]);
  
  const { toast } = useToast();

  const handleMenuClick = (action: string) => {
    toast({ title: "Action", description: `${action} (mock)` });
  };
  
  const toolbarButtons = [
    { icon: Undo, action: 'Undo' },
    { icon: Redo, action: 'Redo' },
    { icon: Printer, action: 'Print' },
    { icon: Paintbrush, action: 'Paint format' },
  ];
  
  const formatButtons = [
      { icon: Bold, style: 'isBold', variant: selectedCellStyle?.isBold },
      { icon: Italic, style: 'isItalic', variant: selectedCellStyle?.isItalic },
      { icon: Strikethrough, style: 'isStrikethrough', variant: selectedCellStyle?.isStrikethrough },
      { icon: Palette, action: 'Text color' },
  ];

  return (
     <div className="bg-background rounded-t-lg border-b border-border">
        {/* Top Header */}
        <div className="flex items-center justify-between p-1 border-b">
            <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-500" />
                <h1 className="text-lg font-semibold">spreadsheet</h1>
                <Menubar className="border-0 p-0 h-auto">
                    {['File', 'Edit', 'View', 'Insert', 'Format', 'Data', 'Tools', 'Extensions', 'Help'].map(menu => (
                        <MenubarMenu key={menu}>
                            <MenubarTrigger className="text-sm h-auto px-2 py-1">{menu}</MenubarTrigger>
                             <MenubarContent>
                                <MenubarItem onClick={() => handleMenuClick(`${menu} > Action 1`)}>Action 1</MenubarItem>
                                <MenubarItem onClick={() => handleMenuClick(`${menu} > Action 2`)}>Action 2</MenubarItem>
                                <MenubarSeparator />
                                <MenubarItem onClick={() => handleMenuClick(`${menu} > Action 3`)}>Action 3</MenubarItem>
                            </MenubarContent>
                        </MenubarMenu>
                    ))}
                </Menubar>
            </div>
            <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={() => handleMenuClick('History')}><Clock className="h-5 w-5"/></Button>
                <Button variant="ghost" size="icon" onClick={() => handleMenuClick('Comments')}><MessageSquare className="h-5 w-5"/></Button>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon"><Video className="h-5 w-5"/></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => handleMenuClick('Start Google Meet')}>Google Meet</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleMenuClick('Start Zoom')}>Zoom</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button className="bg-blue-500 hover:bg-blue-600 text-white">
                      <Users className="mr-2 h-4 w-4" /> Share
                    </Button>
                  </DialogTrigger>
                  <ShareDialog />
                </Dialog>
                <Avatar>
                  <AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" />
                  <AvatarFallback>CN</AvatarFallback>
                </Avatar>
            </div>
        </div>
        {/* Toolbar */}
        <header className="p-1 border-b flex items-center gap-1 flex-wrap bg-background">
            <Button variant="ghost" size="sm" onClick={() => handleMenuClick('Search Menus')}><Search className="h-4 w-4 mr-1" />Menus</Button>
            <div className="w-px h-6 bg-border mx-1" />
            {toolbarButtons.map(({icon: Icon, action}) => 
              <Button key={action} variant="ghost" size="icon" onClick={() => handleMenuClick(action)}><Icon className="h-5 w-5"/></Button>
            )}
            <div className="w-px h-6 bg-border mx-1" />
             <Select defaultValue="100" onValueChange={(value) => handleMenuClick(`Zoom set to ${value}%`)}>
                <SelectTrigger className="w-24 h-8 text-sm">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {['50%', '75%', '90%', '100%', '125%', '150%', '200%'].map(zoom => <SelectItem key={zoom} value={zoom.replace('%', '')}>{zoom}</SelectItem>)}
                </SelectContent>
            </Select>
            <div className="w-px h-6 bg-border mx-1" />
            <Button variant="ghost" size="icon" onClick={() => handleMenuClick('Format as currency')}><DollarSign className="h-5 w-5"/></Button>
            <Button variant="ghost" size="icon" onClick={() => handleMenuClick('Format as percent')}><Percent className="h-5 w-5"/></Button>
            <div className="w-px h-6 bg-border mx-1" />
            <Select defaultValue="Default" onValueChange={(value) => handleMenuClick(`Font changed to ${value}`)}>
                <SelectTrigger className="w-32 h-8 text-sm">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="Default">Default</SelectItem>
                    <SelectItem value="Arial">Arial</SelectItem>
                    <SelectItem value="Verdana">Verdana</SelectItem>
                </SelectContent>
            </Select>
            <div className="flex items-center border rounded-md h-8">
                <Button variant="ghost" size="icon" className="h-full w-8 border-r rounded-r-none" onClick={() => handleMenuClick('Decrease font size')}><Minus className="h-4 w-4" /></Button>
                <Input type="number" defaultValue={10} className="w-12 h-full text-center border-0 focus-visible:ring-0 p-0" />
                <Button variant="ghost" size="icon" className="h-full w-8 border-l rounded-l-none" onClick={() => handleMenuClick('Increase font size')}><Plus className="h-4 w-4" /></Button>
            </div>
            <div className="w-px h-6 bg-border mx-1" />
            {formatButtons.map(({icon: Icon, style, variant, action}) => (
                <Button key={style || action} variant={variant ? "secondary" : "ghost"} size="icon" onClick={() => style ? onStyleToggle(style) : handleMenuClick(action)}>
                    <Icon className="h-5 w-5" />
                </Button>
            ))}
            <div className="w-px h-6 bg-border mx-1" />
            {[
                { icon: PaintBucket, action: 'Fill color' },
                { icon: MinusSquare, action: 'Borders' },
                { icon: Merge, action: 'Merge cells' },
            ].map(({icon: Icon, action}) =>
                <Button key={action} variant="ghost" size="icon" onClick={() => handleMenuClick(action)}><Icon className="h-5 w-5" /></Button>
            )}
            <div className="w-px h-6 bg-border mx-1" />
            {[
                { icon: AlignLeft, action: 'Align left' },
                { icon: AlignVerticalJustifyCenter, action: 'Vertical align' },
                { icon: WrapText, action: 'Text wrap' },
            ].map(({icon: Icon, action}) =>
                <Button key={action} variant="ghost" size="icon" onClick={() => handleMenuClick(action)}><Icon className="h-5 w-5" /></Button>
            )}
            <div className="w-px h-6 bg-border mx-1" />
            {[
                { icon: LinkIcon, action: 'Insert link' },
                { icon: MessageSquare, action: 'Insert comment' },
                { icon: BarChart, action: 'Insert chart' },
                { icon: Filter, action: 'Create filter' },
                { icon: Sigma, action: 'Functions' },
            ].map(({icon: Icon, action}) =>
                <Button key={action} variant="ghost" size="icon" onClick={() => handleMenuClick(action)}><Icon className="h-5 w-5" /></Button>
            )}
        </header>
        {/* Formula Bar */}
        <div className="flex items-center p-1 bg-background">
            <div className="w-16 text-center text-sm font-mono text-muted-foreground border-r pr-2">
              {selectedCell ? `${getColumnName(selectedCell.col)}${selectedCell.row + 1}` : 'A1'}
            </div>
            <Pilcrow className="h-5 w-5 mx-2 text-muted-foreground" />
            <Input
              placeholder="Enter value or formula"
              className="w-full bg-background border-0 focus-visible:ring-0"
              value={formula}
              onChange={onFormulaChange}
              onFocus={onFormulaBarFocus}
            />
      </div>
    </div>
  );
}

const getColumnName = (index: number) => String.fromCharCode(65 + index);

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
    const cell = newData[row][col]
    cell.value = value;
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
      cell.isUnderline && 'underline',
      cell.isStrikethrough && 'line-through'
    );
  };
  
  const toggleStyle = (style: keyof Omit<CellData, 'value'>) => {
    if (!selectedCell) return;
    const { row, col } = selectedCell;
    const newData = data.map(r => r.map(c => ({...c})));
    newData[row][col][style] = !newData[row][col][style];
    setData(newData);
  };
  
  const handleFormulaBarFocus = () => {
    if(selectedCell) {
        setEditingCell(selectedCell);
    }
  };
  
  const handleSheetMenuClick = (action: string) => {
    toast({ title: "Sheet Action", description: `${action} (mock)` });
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
      <div className="flex-1 overflow-auto border-x border-b">
        <Table className="border-collapse">
          <TableHeader className="sticky top-0 bg-card z-10">
            <TableRow>
              <TableHead className="w-12 text-center sticky left-0 bg-secondary z-20 select-none">#</TableHead>
              {Array.from({ length: COLS }).map((_, colIndex) => (
                <TableHead key={colIndex} className="text-center select-none min-w-[150px] bg-secondary">
                  {getColumnName(colIndex)}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, rowIndex) => (
              <TableRow key={rowIndex}>
                <TableCell className="w-12 text-center font-semibold text-muted-foreground sticky left-0 bg-secondary z-10 select-none">{rowIndex + 1}</TableCell>
                {row.map((cell, colIndex) => {
                  const isSelected = selectedCell?.row === rowIndex && selectedCell?.col === colIndex;
                  const isEditing = editingCell?.row === rowIndex && editingCell?.col === colIndex;

                  return (
                    <TableCell
                      key={colIndex}
                      className={cn("p-0 border m-0 h-9 min-w-[150px] group", isSelected && 'ring-2 ring-primary ring-inset z-10 bg-blue-50')}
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
      <div className="flex items-center gap-2 p-1 border-t bg-background rounded-b-lg">
          <Button variant="ghost" size="icon" onClick={() => handleSheetMenuClick('Add Sheet')}><PlusSquare className="h-5 w-5" /></Button>
          <Button variant="ghost" size="icon" onClick={() => handleSheetMenuClick('List all sheets')}><PanelBottom className="h-5 w-5" /></Button>
          <div className="flex items-center">
            <Button variant="secondary" size="sm" className="rounded-r-none border-r-0 h-8">Sheet1</Button>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="secondary" size="icon" className="h-8 w-8 rounded-l-none border-l-0"><ChevronDown className="h-4 w-4" /></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                    <DropdownMenuItem onSelect={() => handleSheetMenuClick('Rename Sheet1')}>Rename</DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => handleSheetMenuClick('Delete Sheet1')}>Delete</DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => handleSheetMenuClick('Duplicate Sheet1')}>Duplicate</DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
          </div>
      </div>
    </div>
  );
}

    

    