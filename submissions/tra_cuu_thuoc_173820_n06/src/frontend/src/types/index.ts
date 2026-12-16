export interface Medicine {
  id:number; name:string; sdk_code?:string|null; strength?:string|null; dosage_form?:string|null;
  manufacturer?:string|null; indication?:string|null; contraindication?:string|null; side_effect?:string|null;
  warning?:string|null; active_ingredient?:string|null; active_ingredients?:{id:number;name:string}[]
}
export interface InteractionResult {
  status?:string; medicine_count?:number; ingredient_count?:number; checked_pairs?:number;
  interactions?:any[]; duplicate_ingredients?:any[]; unverified_pairs?:any[];
  not_analyzed_medicines?:any[]; skipped_medicines?:any[]; medicines?:any[];
  safety_note?:string; message?:string; data_scope?:any; coverage?:{medicines_total?:number;medicines_analyzed?:number;complete?:boolean}
}
export interface OcrResponse {
  success:boolean; history_id?:number; profile_id?:number|null; ocr?:any;
  medicine_matching?:any[]; interaction_analysis?:InteractionResult; interaction_explanation?:any;
  cross_prescription_analysis?:any
}
