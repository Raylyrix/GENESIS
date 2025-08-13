"use client";

import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { 
    Bold, Italic, Underline, DollarSign, Percent, MoreVertical, Link as LinkIcon, 
    BarChart, Strikethrough, PaintBucket, Minus, Plus, Printer, Undo, Redo, 
    Paintbrush, Sigma, Search, MessageSquare, Video, Clock, Star, Pilcrow,
    ChevronDown, ChevronUp, ChevronsUpDown, AlignLeft, AlignCenter, AlignRight,
    WrapText, AlignVerticalJustifyStart, AlignVerticalJustifyCenter, AlignVerticalJustifyEnd,
    ArrowUp, ArrowDown, Merge, Filter, Palette, MinusSquare, PanelBottom, PlusSquare,
    Users, Shield, Link2, Copy, Rocket, File as FileIcon, Share2, Mail, Download, Edit,
    Folder, Star as StarIcon, Trash2, History, CheckCircle, Info, Settings, FilePlus, FolderOpen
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
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent
} from "@/components/ui/dropdown-menu";
import { 
    Menubar, MenubarContent, MenubarItem, MenubarMenu, 
    MenubarSeparator, MenubarTrigger, MenubarSub, MenubarSubTrigger, MenubarSubContent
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
import { suggestSpreadsheetFormulas } from '@/ai/flows/suggest-spreadsheet-formulas';
import { useAuth } from '@/context/auth-context';
import { db } from '@/lib/firebase';
import { doc, setDoc, onSnapshot, getDoc, collection, addDoc } from "firebase/firestore";
import { debounce } from 'lodash';
import { useVirtualizer } from '@tanstack/react-virtual';


const COLS = 1000;
const ROWS = 10000;


type CellData = {
  value: string;
  isBold?: boolean;
  isItalic?: boolean;
  isUnderline?: boolean;
  isStrikethrough?: boolean;
};

const createInitialData = (): Record<string, CellData> => {
    const initialData: Record<string, CellData> = {};

    initialData['0:0'] = { value: "Type '=AI(\"your prompt\")' to generate a formula." };
    initialData['1:0'] = { value: 'Innovate Inc.' };
    initialData['1:1'] = { value: 'Jane Doe' };
    initialData['1:2'] = { value: 'jane.doe@innovate.com' };
    initialData['1:3'] = { value: 'Lead' };
    initialData['1:4'] = { value: '50000' };

    initialData['2:0'] = { value: 'Future Systems' };
    initialData['2:1'] = { value: 'John Smith' };
    initialData['2:2'] = { value: 'john.smith@futuresys.co' };
    initialData['2:3'] = { value: 'Negotiation' };
    initialData['2:4'] = { value: '120000' };
    
    return initialData;
};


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


function SpreadsheetToolbar({ 
  selectedCell, 
  data, 
  formula, 
  onFormulaChange, 
  onStyleToggle, 
  onFormulaBarFocus,
  onNewSheet,
  onPrint,
  onDownloadCSV
}) {
  const selectedCellStyle = useMemo(() => {
    if (!selectedCell) return {};
    const key = `${selectedCell.row}:${selectedCell.col}`;
    return data[key] || {};
  }, [selectedCell, data]);
  
  const { toast } = useToast();

  const handleMenuClick = (action: string) => {
    toast({ title: "Action", description: `${action} (mock)` });
  };
  
  const toolbarButtons = [
    { icon: Undo, action: 'Undo' },
    { icon: Redo, action: 'Redo' },
    { icon: Printer, action: 'Print', onClick: onPrint },
    { icon: Paintbrush, action: 'Paint format' },
  ];
  
  const formatButtons = [
      { icon: Bold, style: 'isBold', variant: selectedCellStyle?.isBold },
      { icon: Italic, style: 'isItalic', variant: selectedCellStyle?.isItalic },
      { icon: Underline, style: 'isUnderline', variant: selectedCellStyle?.isUnderline },
      { icon: Strikethrough, style: 'isStrikethrough', variant: selectedCellStyle?.isStrikethrough },
      { icon: Palette, action: 'Text color' },
  ];
  
  const menus = {
    "File": [
      { label: "New", icon: FilePlus, onClick: onNewSheet },
      { label: "Open", icon: FolderOpen, shortcut: "Ctrl+O", onClick: () => handleMenuClick("Open") },
      { label: "Import", icon: Download, onClick: () => handleMenuClick("Import")},
      { label: "Make a copy", icon: Copy, onClick: () => handleMenuClick("Make a copy")},
      { separator: true },
      { label: "Share", icon: Share2, items: ["Share with others", "Get link"] },
      { label: "Email", icon: Mail, items: ["Email this file", "Email collaborators"] },
      { label: "Download", icon: Download, items: [
          { label: "CSV (.csv)", onClick: onDownloadCSV },
          { label: "PDF (.pdf)", onClick: () => handleMenuClick("Download PDF") },
      ]},
      { separator: true },
      { label: "Rename", icon: Edit, onClick: () => handleMenuClick("Rename")},
      { label: "Move", icon: Folder, onClick: () => handleMenuClick("Move")},
      { label: "Move to bin", icon: Trash2, onClick: () => handleMenuClick("Move to bin")},
      { separator: true },
      { label: "Version history", icon: History, onClick: () => handleMenuClick("Version history")},
      { label: "Make available offline", icon: CheckCircle, onClick: () => handleMenuClick("Make available offline")},
      { separator: true },
      { label: "Details", icon: Info, onClick: () => handleMenuClick("Details")},
      { label: "Settings", icon: Settings, onClick: () => handleMenuClick("Settings")},
      { separator: true },
      { label: "Print", icon: Printer, shortcut: "Ctrl+P", onClick: onPrint },
    ],
    "Edit": [], "View": [], "Insert": [], "Format": [], "Data": [], "Tools": [], "AI Assistant": [], "Power User Menu": []
  };

  return (
     <div className="bg-background rounded-t-lg border-b border-border">
        {/* Top Header */}
        <div className="flex items-center justify-between p-1 border-b">
            <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-500" />
                <h1 className="text-lg font-semibold">SheetX AI</h1>
                 <Menubar className="border-0 p-0 h-auto">
                    {Object.entries(menus).map(([menuTitle, menuItems]) => (
                        <MenubarMenu key={menuTitle}>
                            <MenubarTrigger className="text-sm h-auto px-2 py-1">
                                {menuTitle === "Power User Menu" && <Rocket className="w-4 h-4 mr-2" />}
                                {menuTitle}
                            </MenubarTrigger>
                            <MenubarContent>
                                {menuItems.map((item, index) => (
                                    item.separator ? <MenubarSeparator key={`sep-${index}`} /> :
                                    item.items ? (
                                        <MenubarSub key={item.label}>
                                            <MenubarSubTrigger>
                                              {item.icon && <item.icon className="w-4 h-4 mr-2" />}
                                              {item.label}
                                            </MenubarSubTrigger>
                                            <MenubarSubContent>
                                                {item.items.map(subItem => (
                                                    typeof subItem === 'string' ?
                                                    <MenubarItem key={subItem} onClick={() => handleMenuClick(`${menuTitle} > ${item.label} > ${subItem}`)}>{subItem}</MenubarItem>
                                                    : <MenubarItem key={subItem.label} onClick={subItem.onClick}>{subItem.label}</MenubarItem>
                                                ))}
                                            </MenubarSubContent>
                                        </MenubarSub>
                                    ) : (
                                        <MenubarItem key={item.label} onClick={item.onClick}>
                                          {item.icon && <item.icon className="w-4 h-4 mr-2" />}
                                          {item.label}
                                          {item.shortcut && <span className="ml-auto text-xs text-muted-foreground">{item.shortcut}</span>}
                                        </MenubarItem>
                                    )
                                ))}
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
            {toolbarButtons.map(({icon: Icon, action, onClick}) => 
              <Button key={action} variant="ghost" size="icon" onClick={onClick || (() => handleMenuClick(action))}><Icon className="h-5 w-5"/></Button>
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
              onBlur={() => onFormulaChange(undefined, true)}
            />
      </div>
    </div>
  );
}

const getColumnName = (index: number) => {
    let name = '';
    let dividend = index + 1;
    while (dividend > 0) {
        const modulo = (dividend - 1) % 26;
        name = String.fromCharCode(65 + modulo) + name;
        dividend = Math.floor((dividend - modulo) / 26);
    }
    return name;
}

export function Spreadsheet() {
  const [data, setData] = useState<Record<string, CellData>>({});
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>({row: 0, col: 0});
  const [editingCell, setEditingCell] = useState<{ row: number; col: number } | null>(null);
  const [formula, setFormula] = useState('');
  const [sheetId, setSheetId] = useState<string | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();
  const [isToolbarVisible, setIsToolbarVisible] = useState(false);

  const parentRef = useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: ROWS,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 35,
    overscan: 5,
  });

  const columnVirtualizer = useVirtualizer({
    horizontal: true,
    count: COLS,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 100,
    overscan: 5,
  });

  const debouncedSave = useCallback(
    debounce((sheetIdToSave, newData) => {
      if (user && sheetIdToSave) {
        const sheetRef = doc(db, "users", user.uid, "sheets", sheetIdToSave);
        setDoc(sheetRef, { cells: JSON.stringify(newData), title: "My Spreadsheet" }, { merge: true });
      }
    }, 1000),
    [user]
  );
  
 const handleNewSheet = async () => {
    if (!user) return;
    try {
      const sheetsCollection = collection(db, "users", user.uid, "sheets");
      // Check for existing sheets first to determine if we should create a new one.
      const newSheetDoc = await addDoc(sheetsCollection, {
        title: "Untitled Spreadsheet",
        cells: JSON.stringify(createInitialData()),
        createdAt: new Date()
      });
      setSheetId(newSheetDoc.id);
      setData(createInitialData()); // Set local data to initial state
      toast({ title: "New Sheet Created", description: "A new blank spreadsheet has been created." });
    } catch (error) {
      console.error("Error creating new sheet:", error);
      toast({ variant: "destructive", title: "Error", description: "Could not create a new sheet." });
    }
  };

 useEffect(() => {
    if (!user) return;
    
    // For simplicity, we'll load the first sheet or create a new one.
    // A proper implementation would involve a sheet list/picker.
    const bootstrapSheet = async () => {
        const sheetRef = doc(db, "users", user.uid, "sheets", "default"); // Use a predictable ID
        const docSnap = await getDoc(sheetRef);

        if (docSnap.exists()) {
            try {
                const docData = docSnap.data();
                if (docData && docData.cells) {
                    const parsedData = JSON.parse(docData.cells);
                    setData(parsedData);
                    setSheetId("default");
                }
            } catch (e) {
                console.error("Error parsing sheet data from Firestore:", e);
                setData(createInitialData());
                setSheetId("default");
            }
        } else {
            // Document doesn't exist, create it with initial data
            const initialData = createInitialData();
            await setDoc(sheetRef, { 
                cells: JSON.stringify(initialData), 
                title: "My First Spreadsheet",
                createdAt: new Date() 
            });
            setData(initialData);
            setSheetId("default");
        }
    };
    
    if (!sheetId) {
        bootstrapSheet();
    }

    if (sheetId) {
        const sheetRef = doc(db, "users", user.uid, "sheets", sheetId);
        const unsubscribe = onSnapshot(sheetRef, (doc) => {
            if (doc.exists()) {
                try {
                    const docData = doc.data();
                    if (docData && docData.cells) {
                        const parsedData = JSON.parse(docData.cells);
                        setData(parsedData);
                    }
                } catch (e) {
                    console.error("Error parsing sheet data from Firestore:", e);
                    // Avoid resetting data if parse fails, could be a transient issue
                }
            }
        }, (error) => {
            console.error("Firestore snapshot error:", error);
            toast({
                variant: "destructive",
                title: "Connection Error",
                description: "Could not connect to the database. Please check your security rules and internet connection.",
            });
        });
        return () => unsubscribe();
    }
  }, [user, sheetId, toast]);

  const updateData = (newData: Record<string, CellData>) => {
    setData(newData);
    if (sheetId) {
      debouncedSave(sheetId, newData);
    }
  };
  
  const getCell = (row: number, col: number) => {
      return data[`${row}:${col}`] ?? { value: '' };
  };

  useEffect(() => {
    if (selectedCell) {
        setFormula(getCell(selectedCell.row, selectedCell.col).value);
    }
  }, [selectedCell, data]);

  const handleCellChange = async (row: number, col: number, value: string) => {
    const key = `${row}:${col}`;
    const newData = {...data};
    const cell = newData[key] ?? {};
    
    if (value.startsWith('=AI("') && value.endsWith('")')) {
        const prompt = value.substring(5, value.length - 2);
        try {
            const result = await suggestSpreadsheetFormulas({ description: prompt });
            newData[key] = { ...cell, value: result.formula };
        } catch (error) {
            console.error("AI formula suggestion failed:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to generate formula. Please try again.",
            });
            newData[key] = { ...cell, value };
        }
    } else {
        newData[key] = { ...cell, value };
    }

    updateData(newData);
  };

  const handleSelectCell = (row: number, col: number) => {
    if (editingCell?.row === row && editingCell?.col === col) return;
    setSelectedCell({ row, col });
    setFormula(getCell(row, col).value);
    setEditingCell(null);
  };
  
  const handleDoubleClick = (row: number, col: number) => {
    setSelectedCell({ row, col });
    setEditingCell({ row, col });
    setFormula(getCell(row, col).value);
  };

  const handleFormulaChange = (e?: React.ChangeEvent<HTMLInputElement>, commit: boolean = false) => {
    const newFormula = e ? e.target.value : formula;
    setFormula(newFormula);
    if (commit && selectedCell) {
        handleCellChange(selectedCell.row, selectedCell.col, newFormula);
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
    const key = `${row}:${col}`;
    const newData = {...data};
    const cell = newData[key] ?? { value: '' };
    newData[key] = { ...cell, [style]: !cell[style] };
    updateData(newData);
  };
  
  const handleFormulaBarFocus = () => {
    if(selectedCell) {
        setEditingCell(selectedCell);
    }
  };
  
  const handleSheetMenuClick = (action: string) => {
    toast({ title: "Sheet Action", description: `${action} (mock)` });
  };
  
  const handlePrint = () => {
    window.print();
  };
  
  const handleDownloadCSV = () => {
    let csvContent = "";
    // This is a naive implementation. A real implementation would need to handle
    // complex data, escaping, and large datasets more gracefully.
    const maxRow = Math.max(...Object.keys(data).map(k => parseInt(k.split(':')[0], 10)));
    const maxCol = Math.max(...Object.keys(data).map(k => parseInt(k.split(':')[1], 10)));

    for (let i = 0; i <= maxRow; i++) {
        const row = [];
        for (let j = 0; j <= maxCol; j++) {
            const cellValue = data[`${i}:${j}`]?.value || "";
            // Handle commas and quotes
            const escapedValue = `"${cellValue.replace(/"/g, '""')}"`;
            row.push(escapedValue);
        }
        csvContent += row.join(',') + '\r\n';
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", "spreadsheet.csv");
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
     toast({ title: "CSV Downloaded", description: "Your spreadsheet has been downloaded as a CSV file." });
  };


  const CellMenu = ({row, col}: {row: number, col: number}) => {
    const cell = getCell(row, col);
    return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-6 w-6 ml-auto opacity-0 group-hover:opacity-100">
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onSelect={() => toast({title: "Data Enrichment (mock)", description:`Enriching data for ${cell.value}`})}>
          <LinkIcon className="mr-2 h-4 w-4" />
          <span>Enrich with Web Data</span>
        </DropdownMenuItem>
         <DropdownMenuItem onSelect={() => toast({title: "Data Visualization (mock)", description:`Creating chart from column ${getColumnName(col)}`})}>
          <BarChart className="mr-2 h-4 w-4" />
          <span>Visualize Column</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )};

  return (
    <div 
      className="flex flex-col h-full bg-card shadow-sm p-4 relative"
      onMouseEnter={() => setIsToolbarVisible(true)}
      onMouseLeave={() => setIsToolbarVisible(false)}
    >
        <div className={cn(
            "absolute top-4 left-4 right-4 z-30 transition-all duration-300 ease-in-out",
            isToolbarVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-full pointer-events-none"
        )}>
            <ClientOnly>
                <SpreadsheetToolbar
                    selectedCell={selectedCell}
                    data={data}
                    formula={formula}
                    onFormulaChange={handleFormulaChange}
                    onStyleToggle={toggleStyle}
                    onFormulaBarFocus={handleFormulaBarFocus}
                    onNewSheet={handleNewSheet}
                    onPrint={handlePrint}
                    onDownloadCSV={handleDownloadCSV}
                />
            </ClientOnly>
        </div>

       <div ref={parentRef} className="flex-1 overflow-auto border relative">
        <div
          style={{
            height: `${rowVirtualizer.getTotalSize()}px`,
            width: `${columnVirtualizer.getTotalSize()}px`,
            position: 'relative',
          }}
        >
          {/* Header Row */}
          <div
            className="sticky top-0 z-20"
            style={{
              display: 'flex',
              position: 'sticky',
              top: 0,
              left: `${-columnVirtualizer.options.scrollPaddingStart}px`,
              marginLeft: `${rowVirtualizer.options.scrollPaddingStart}px`,
            }}
          >
            <div className="w-12 text-center sticky left-0 bg-secondary z-20 select-none flex items-center justify-center border-b border-r">#</div>
            {columnVirtualizer.getVirtualItems().map((virtualColumn) => (
              <div
                key={virtualColumn.index}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: `${virtualColumn.size}px`,
                  height: '35px',
                  transform: `translateX(${virtualColumn.start}px)`,
                }}
                className="text-center select-none min-w-[100px] bg-secondary border-b border-r flex items-center justify-center"
              >
                {getColumnName(virtualColumn.index)}
              </div>
            ))}
          </div>

          {/* Data Rows */}
          {rowVirtualizer.getVirtualItems().map((virtualRow) => (
            <div
              key={virtualRow.index}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: `${virtualRow.size}px`,
                transform: `translateY(${virtualRow.start + 35}px)`, // +35 for header height
                display: 'flex',
              }}
            >
              <div className="w-12 text-center font-semibold text-muted-foreground sticky left-0 bg-secondary z-10 select-none flex items-center justify-center border-b border-r">{virtualRow.index + 1}</div>
              {columnVirtualizer.getVirtualItems().map((virtualColumn) => {
                const rowIndex = virtualRow.index;
                const colIndex = virtualColumn.index;
                const isSelected = selectedCell?.row === rowIndex && selectedCell?.col === colIndex;
                const isEditing = editingCell?.row === rowIndex && editingCell?.col === colIndex;
                const cell = getCell(rowIndex, colIndex);

                return (
                  <div
                    key={virtualColumn.index}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: `${virtualColumn.size}px`,
                      height: `${virtualRow.size}px`,
                      transform: `translateX(${virtualColumn.start}px)`,
                    }}
                    className={cn("p-0 border-b border-r m-0 h-9 min-w-[100px] group", isSelected && 'ring-2 ring-primary ring-inset z-10 bg-blue-50')}
                    onClick={() => handleSelectCell(rowIndex, colIndex)}
                    onDoubleClick={() => handleDoubleClick(rowIndex, colIndex)}
                  >
                    {isEditing ? (
                      <Input
                        autoFocus
                        value={cell.value}
                        onChange={(e) => {
                          const key = `${rowIndex}:${colIndex}`;
                          const newData = {...data};
                          newData[key] = { ...getCell(rowIndex, colIndex), value: e.target.value };
                          setData(newData);
                        }}
                        onBlur={(e) => {
                          setEditingCell(null);
                          handleCellChange(rowIndex, colIndex, e.target.value);
                        }}
                        onKeyDown={(e) => { 
                          if(e.key === 'Enter') {
                              setEditingCell(null);
                              handleCellChange(rowIndex, colIndex, e.target.value);
                          }
                        }}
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
                  </div>
                );
              })}
            </div>
          ))}
        </div>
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
