declare module "pdf-parse" {
  export interface PDFParseOptions {
    data: Uint8Array | Buffer;
    verbosity?: number;
    [key: string]: any;
  }

  export interface PDFParseTextResult {
    text: string;
    total: number;
    pages: { text: string; num: number }[];
  }

  export class PDFParse {
    constructor(options: PDFParseOptions);
    static setWorker(workerSrc: string): string;
    getText(params?: any): Promise<PDFParseTextResult>;
    destroy(): Promise<void>;
  }
}
