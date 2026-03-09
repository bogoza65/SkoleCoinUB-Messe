import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Upload, FileText, Check, X, Loader2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useQueryClient } from '@tanstack/react-query';

interface ParsedUser {
  name: string;
  email: string;
  role: 'student' | 'teacher' | 'admin';
  password: string;
  isValid: boolean;
  error?: string;
}

interface ImportResult {
  success: boolean;
  name: string;
  email: string;
  error?: string;
}

const roleLabels: Record<string, string> = {
  student: 'Elev',
  teacher: 'Lærer',
  admin: 'Admin',
};

export const BulkImportDialog = () => {
  const { user, isDemoMode } = useAuth();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [parsedUsers, setParsedUsers] = useState<ParsedUser[]>([]);
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [importResults, setImportResults] = useState<ImportResult[]>([]);
  const [step, setStep] = useState<'upload' | 'preview' | 'importing' | 'complete'>('upload');

  const resetState = () => {
    setParsedUsers([]);
    setImportProgress(0);
    setImportResults([]);
    setStep('upload');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      parseCSV(text);
    };
    reader.readAsText(file);
  };

  // Email regex for proper validation
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  // Username regex - alphanumeric and underscores, 3-30 chars
  const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,30}$/;
  
  // Maximum lengths for input fields
  const MAX_NAME_LENGTH = 100;
  const MAX_EMAIL_LENGTH = 255;
  const MAX_PASSWORD_LENGTH = 128;
  const MIN_PASSWORD_LENGTH = 6;

  /**
   * Sanitize CSV value to prevent CSV injection attacks.
   * Dangerous characters at the start of a value can trigger formula execution
   * when the CSV is opened in spreadsheet software.
   */
  const sanitizeCSVValue = (value: string): string => {
    const trimmed = value.trim();
    // Check for formula injection characters at the start
    if (['+', '-', '=', '@', '\t', '\r'].includes(trimmed[0])) {
      return "'" + trimmed; // Prefix with single quote to prevent formula execution
    }
    return trimmed;
  };

  /**
   * Parse a CSV line handling quoted values with commas inside.
   * Simple implementation that handles basic quoted fields.
   */
  const parseCSVLine = (line: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        // Handle escaped quotes (double quotes inside quoted field)
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++; // Skip next quote
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(sanitizeCSVValue(current));
        current = '';
      } else {
        current += char;
      }
    }
    
    // Push the last field
    result.push(sanitizeCSVValue(current));
    return result;
  };

  const parseCSV = (text: string) => {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length < 2) {
      toast.error('CSV-filen må ha en header-rad og minst én bruker');
      return;
    }

    const header = parseCSVLine(lines[0]).map(h => h.toLowerCase().trim());
    const nameIndex = header.findIndex(h => h === 'navn' || h === 'name');
    const emailIndex = header.findIndex(h => h === 'epost' || h === 'email' || h === 'e-post');
    const roleIndex = header.findIndex(h => h === 'rolle' || h === 'role');
    const passwordIndex = header.findIndex(h => h === 'passord' || h === 'password');

    if (nameIndex === -1 || emailIndex === -1 || roleIndex === -1 || passwordIndex === -1) {
      toast.error('CSV-filen må ha kolonnene: navn, epost, rolle, passord');
      return;
    }

    const users: ParsedUser[] = [];
    const seenEmails = new Set<string>();
    
    for (let i = 1; i < lines.length; i++) {
      const values = parseCSVLine(lines[i]);
      const name = values[nameIndex] || '';
      const email = (values[emailIndex] || '').toLowerCase();
      const roleRaw = (values[roleIndex] || '').toLowerCase();
      const password = values[passwordIndex] || '';

      // Map Norwegian role names
      let role: 'student' | 'teacher' | 'admin' = 'student';
      if (roleRaw === 'student' || roleRaw === 'elev') role = 'student';
      else if (roleRaw === 'teacher' || roleRaw === 'lærer' || roleRaw === 'laerer') role = 'teacher';
      else if (roleRaw === 'admin' || roleRaw === 'administrator') role = 'admin';

      let isValid = true;
      let error = '';

      // Determine if epost is email or username
      const isEmail = email.includes('@');

      // Validate name
      if (!name) {
        isValid = false;
        error = 'Mangler navn';
      } else if (name.length > MAX_NAME_LENGTH) {
        isValid = false;
        error = `Navn må være maks ${MAX_NAME_LENGTH} tegn`;
      }
      // Validate email OR username
      else if (!email) {
        isValid = false;
        error = 'Mangler e-post/brukernavn';
      } else if (isEmail) {
        // Validate as email
        if (!EMAIL_REGEX.test(email)) {
          isValid = false;
          error = 'Ugyldig e-postformat';
        } else if (email.length > MAX_EMAIL_LENGTH) {
          isValid = false;
          error = `E-post må være maks ${MAX_EMAIL_LENGTH} tegn`;
        }
      } else {
        // Validate as username
        if (!USERNAME_REGEX.test(email)) {
          isValid = false;
          error = 'Brukernavn må være 3-30 tegn (bokstaver, tall, _)';
        }
      }
      // Check for duplicates
      if (isValid && seenEmails.has(email)) {
        isValid = false;
        error = 'Duplikat e-post/brukernavn i filen';
      }
      // Validate password
      else if (!password || password.length < MIN_PASSWORD_LENGTH) {
        isValid = false;
        error = `Passord må være minst ${MIN_PASSWORD_LENGTH} tegn`;
      } else if (password.length > MAX_PASSWORD_LENGTH) {
        isValid = false;
        error = `Passord må være maks ${MAX_PASSWORD_LENGTH} tegn`;
      }

      // Track seen emails/usernames to detect duplicates
      if (email) {
        seenEmails.add(email);
      }

      users.push({ name, email, role, password, isValid, error });
    }

    setParsedUsers(users);
    setStep('preview');
  };

  const handleImport = async () => {
    if (isDemoMode) {
      toast.success('Demo-modus: Import simulert!');
      setIsOpen(false);
      resetState();
      return;
    }

    const validUsers = parsedUsers.filter(u => u.isValid);
    if (validUsers.length === 0) {
      toast.error('Ingen gyldige brukere å importere');
      return;
    }

    setIsImporting(true);
    setStep('importing');
    const results: ImportResult[] = [];

    for (let i = 0; i < validUsers.length; i++) {
      const userData = validUsers[i];
      setImportProgress(Math.round(((i + 1) / validUsers.length) * 100));

      try {
        const { data, error } = await supabase.functions.invoke('admin-create-user', {
          body: {
            email: userData.email,
            password: userData.password,
            name: userData.name,
            role: userData.role,
            schoolId: user?.schoolId,
          },
        });

        if (error) throw error;
        if (data.error) throw new Error(data.error);

        results.push({ success: true, name: userData.name, email: userData.email });
      } catch (error) {
        results.push({
          success: false,
          name: userData.name,
          email: userData.email,
          error: error instanceof Error ? error.message : 'Ukjent feil',
        });
      }
    }

    setImportResults(results);
    setIsImporting(false);
    setStep('complete');
    queryClient.invalidateQueries({ queryKey: ['admin-users'] });

    const successCount = results.filter(r => r.success).length;
    const failCount = results.filter(r => !r.success).length;

    if (failCount === 0) {
      toast.success(`${successCount} brukere importert!`);
    } else {
      toast.warning(`${successCount} importert, ${failCount} feilet`);
    }
  };

  const validCount = parsedUsers.filter(u => u.isValid).length;
  const invalidCount = parsedUsers.filter(u => !u.isValid).length;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      setIsOpen(open);
      if (!open) resetState();
    }}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Upload className="w-4 h-4 mr-2" />
          Importer CSV
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Importer brukere fra CSV</DialogTitle>
          <DialogDescription>
            Last opp en CSV-fil med brukere. Filen må ha kolonnene: navn, epost, rolle, passord.
            E-post-kolonnen kan inneholde ekte e-post (f.eks. ola@skole.no) eller brukernavn (f.eks. olam).
          </DialogDescription>
        </DialogHeader>

        {step === 'upload' && (
          <div className="space-y-4">
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
              <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-sm text-muted-foreground mb-4">
                Dra og slipp CSV-fil her, eller klikk for å velge fil
              </p>
              <Input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="max-w-xs mx-auto"
              />
            </div>
            <div className="bg-muted/50 p-4 rounded-lg">
              <p className="text-sm font-medium mb-2">Eksempel på CSV-format:</p>
              <code className="text-xs block bg-background p-2 rounded">
                navn,epost,rolle,passord<br />
                Ola Nordmann,ola@skole.no,elev,passord123<br />
                Kari Hansen,karih,lærer,passord456<br />
                Emma Berg,emmab,elev,passord789
              </code>
              <p className="text-xs text-muted-foreground mt-2">
                Epost kan være ekte e-post (med @) eller bare brukernavn (uten @)
              </p>
            </div>
          </div>
        )}

        {step === 'preview' && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="gap-1">
                <Check className="w-3 h-3 text-success" />
                {validCount} gyldige
              </Badge>
              {invalidCount > 0 && (
                <Badge variant="destructive" className="gap-1">
                  <X className="w-3 h-3" />
                  {invalidCount} ugyldige
                </Badge>
              )}
            </div>
            <div className="max-h-64 overflow-y-auto border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Status</TableHead>
                    <TableHead>Navn</TableHead>
                    <TableHead>E-post/Brukernavn</TableHead>
                    <TableHead>Rolle</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {parsedUsers.map((user, index) => (
                    <TableRow key={index} className={!user.isValid ? 'bg-destructive/10' : ''}>
                      <TableCell>
                        {user.isValid ? (
                          <Check className="w-4 h-4 text-success" />
                        ) : (
                          <div className="flex items-center gap-1 text-destructive">
                            <AlertCircle className="w-4 h-4" />
                            <span className="text-xs">{user.error}</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell>{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{roleLabels[user.role]}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {step === 'importing' && (
          <div className="space-y-4 py-8">
            <div className="flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-gold" />
            </div>
            <p className="text-center text-muted-foreground">Importerer brukere...</p>
            <Progress value={importProgress} className="w-full" />
            <p className="text-center text-sm text-muted-foreground">{importProgress}%</p>
          </div>
        )}

        {step === 'complete' && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="gap-1 bg-success/10 text-success border-success">
                <Check className="w-3 h-3" />
                {importResults.filter(r => r.success).length} importert
              </Badge>
              {importResults.filter(r => !r.success).length > 0 && (
                <Badge variant="destructive" className="gap-1">
                  <X className="w-3 h-3" />
                  {importResults.filter(r => !r.success).length} feilet
                </Badge>
              )}
            </div>
            <div className="max-h-64 overflow-y-auto border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Status</TableHead>
                    <TableHead>Navn</TableHead>
                    <TableHead>E-post</TableHead>
                    <TableHead>Melding</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {importResults.map((result, index) => (
                    <TableRow key={index} className={!result.success ? 'bg-destructive/10' : ''}>
                      <TableCell>
                        {result.success ? (
                          <Check className="w-4 h-4 text-success" />
                        ) : (
                          <X className="w-4 h-4 text-destructive" />
                        )}
                      </TableCell>
                      <TableCell>{result.name}</TableCell>
                      <TableCell>{result.email}</TableCell>
                      <TableCell className="text-sm">
                        {result.success ? 'Opprettet' : result.error}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        <DialogFooter>
          {step === 'upload' && (
            <Button variant="outline" onClick={() => setIsOpen(false)}>Avbryt</Button>
          )}
          {step === 'preview' && (
            <>
              <Button variant="outline" onClick={resetState}>
                Velg ny fil
              </Button>
              <Button variant="gold" onClick={handleImport} disabled={validCount === 0}>
                Importer {validCount} brukere
              </Button>
            </>
          )}
          {step === 'complete' && (
            <Button variant="gold" onClick={() => { setIsOpen(false); resetState(); }}>
              Lukk
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
