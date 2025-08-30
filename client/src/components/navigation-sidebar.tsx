import { ScrollArea } from "@/components/ui/scroll-area";
import { bookContent as paperContent } from "@shared/book-content";

// Create a table of contents based on the actual chapter structure
const createTableOfContents = () => {
  // Table of contents with proper chapter IDs that match the document renderer
  const tableOfContents: Array<{ id: string; title: string; level: number }> = [
    { id: "chapter-1", title: "Chapter 1: The Incompleteness of Dedekind's Axiom-set", level: 0 },
    { id: "chapter-2", title: "Chapter 2: The Nature of Natural Numbers", level: 0 },
    { id: "chapter-3", title: "Chapter 3: The Definitions of \"0\" and \"+1\"", level: 0 },
    { id: "chapter-4", title: "Chapter 4: Serial Order", level: 0 },
    { id: "chapter-5", title: "Chapter 5: Finite and Infinite", level: 0 },
    { id: "chapter-6", title: "Chapter 6: Mathematical Induction", level: 0 },
    { id: "chapter-7", title: "Chapter 7: Rational and Real Numbers", level: 0 },
    { id: "chapter-8", title: "Chapter 8: Infinite Cardinal Numbers", level: 0 },
    { id: "chapter-9", title: "Chapter 9: Ordinal Numbers and Infinite Series", level: 0 },
    { id: "chapter-10", title: "Chapter 10: Logic as the Essence of Philosophy", level: 0 },
    { id: "chapter-11", title: "Chapter 11: Mathematics and Logic", level: 0 },
    { id: "chapter-12", title: "Chapter 12: The Axiom of Choice and the Law of Excluded Middle", level: 0 },
    { id: "chapter-13", title: "Chapter 13: The Axiom of Infinity and the Theory of Types", level: 0 },
    { id: "chapter-14", title: "Chapter 14: Incompatibility and the Consequence-relation", level: 0 },
    { id: "chapter-15", title: "Chapter 15: Propositional Functions", level: 0 },
    { id: "chapter-16", title: "Chapter 16: Classes", level: 0 },
    { id: "chapter-17", title: "Chapter 17: Descriptions", level: 0 }
  ];
  
  return tableOfContents;
};

const tableOfContents = createTableOfContents();



export default function NavigationSidebar() {
  const handleNavClick = (id: string) => {
    console.log(`Clicking navigation item: ${id}`);
    
    // First try to find exact ID match
    let element = document.getElementById(id);
    console.log(`Found element by ID: ${!!element}`);
    
    // If not found by exact ID, try to find the section by searching for its content
    if (!element) {
      // Find the corresponding section in the book content
      const section = paperContent.sections.find((s: { id: string; title: string; content: string }) => s.id === id);
      if (section) {
        console.log(`Searching for section: ${section.title}`);
        
        // Find all elements in the document content area
        const contentArea = document.querySelector('[data-document-content]');
        if (contentArea) {
          const allElements = contentArea.querySelectorAll('h1, h2, h3, h4, h5, h6, p');
          for (let i = 0; i < allElements.length; i++) {
            const el = allElements[i];
            const textContent = el.textContent || '';
            
            // Look for elements that contain the section title or beginning of content
            if ((textContent.includes(section.title) || 
                 textContent.includes(section.content.substring(0, 50))) && 
                textContent.length > 20) {
              element = el as HTMLElement;
              console.log(`Found element by content search: ${el.tagName} - ${textContent.substring(0, 50)}...`);
              break;
            }
          }
        }
      }
    }
    
    if (element) {
      console.log(`Scrolling to element: ${element.tagName}#${element.id || 'no-id'}`);
      element.scrollIntoView({ behavior: "smooth", block: "start" });
      
      // Add a temporary highlight to show the user where they landed
      element.style.backgroundColor = '#fef3c7';
      setTimeout(() => {
        element.style.backgroundColor = '';
      }, 2000);
    } else {
      console.log(`No element found for navigation ID: ${id}`);
    }
  };

  return (
    <aside className="w-48 bg-card shadow-sm border-r border-border sticky top-16 h-[calc(100vh-160px)]">
      <div className="p-3 h-full flex flex-col">
        <h3 className="font-inter font-semibold text-sm text-foreground mb-3 flex-shrink-0">
          Table of Contents
        </h3>
        <ScrollArea className="flex-1 h-full">
          <div className="pr-2">
            <nav className="space-y-1">
              {tableOfContents.map((entry) => (
                <button
                  key={entry.id}
                  onClick={() => handleNavClick(entry.id)}
                  className={`block w-full text-left px-2 py-1.5 text-xs hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-700 dark:hover:text-blue-300 rounded transition-colors font-normal ${
                    entry.level === 0 ? 'text-slate-800 dark:text-slate-200' : 
                    entry.level === 1 ? 'pl-4 text-slate-700 dark:text-slate-300' : 
                    'pl-6 text-slate-700 dark:text-slate-300'
                  }`}
                  title={entry.title}
                >
                  <span className="block text-xs leading-tight whitespace-normal">
                    {entry.title}
                  </span>
                </button>
              ))}
            </nav>
          </div>
        </ScrollArea>
      </div>
    </aside>
  );
}
