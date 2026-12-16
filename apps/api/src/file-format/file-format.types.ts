export interface FileFormat {
  id: number;
  name: string;
  skipRows: number;
  dateIndex: number;
  summaryIndex: number;
  amountIndex: number;
  dateFormat: string;
  positiveIsSpending: boolean;
}

export type DuplicateNameErr = "DuplicateNameErr";
