
"use client";

import { Spreadsheet } from "@/components/spreadsheet";
import { DynamicIsland } from "@/components/dynamic-island";
import { EmailComposer } from "@/components/email-composer";
import { Scheduler } from "@/components/scheduler";
import { GenesisChat } from "@/components/genesis-chat";
import { useApp } from "@/context/app-context";
import { ClientOnly } from "@/components/client-only";
import { useAuth } from "@/context/auth-context";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { SidebarProvider, Sidebar } from "@/components/ui/sidebar";

export default function DashboardPage() {
  const { activeView, setActiveView, sheetData } = useApp();
  const { user, loading } = useAuth();
  const router = useRouter();
  const [headers, setHeaders] = useState<string[]>([]);
  const [firstRowData, setFirstRowData] = useState<Record<string, string>>({});


  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);
  
  useEffect(() => {
      if (sheetData) {
          const headerKeys: Record<number, string> = {};
          const newFirstRow: Record<string, string> = {};
          let maxCol = -1;

          // Find all headers in the first row (row 0)
          Object.keys(sheetData).forEach(key => {
              const [row, col] = key.split(':').map(Number);
              if (row === 0) {
                  const headerValue = sheetData[key]?.value;
                  if (headerValue) {
                      headerKeys[col] = `{{${headerValue}}}`;
                      maxCol = Math.max(maxCol, col);
                  }
              }
          });
          
          const headerArray = [];
          for (let i = 0; i <= maxCol; i++) {
              if (headerKeys[i]) {
                headerArray.push(headerKeys[i]);
              }
          }
          setHeaders(headerArray);

          // Find data for the first data row (row 1)
          if (maxCol > -1) {
            for(let i = 0; i <= maxCol; i++) {
                const header = headerKeys[i];
                if(header){
                  const cellValue = sheetData[`1:${i}`]?.value || '';
                  newFirstRow[header] = cellValue;
                }
            }
          }
          setFirstRowData(newFirstRow);
      }
  }, [sheetData]);

  if (loading || !user) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="h-screen w-screen bg-background overflow-hidden flex flex-col">
        <ClientOnly>
          <DynamicIsland />
        </ClientOnly>
        <div className="flex flex-1 overflow-hidden">
            <main className="flex-1 overflow-hidden p-4">
              <Spreadsheet />
            </main>
            <Sidebar>
                <GenesisChat />
            </Sidebar>
        </div>
        
        <EmailComposer 
          open={activeView === 'email'} 
          onOpenChange={(open) => !open && setActiveView(null)}
          placeholders={headers}
          firstRowData={firstRowData}
        />
        <Scheduler
          open={activeView === 'scheduler'}
          onOpenChange={(open) => !open && setActiveView(null)}
        />
      </div>
    </SidebarProvider>
  );
}
