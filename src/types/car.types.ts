export interface CarReview {
  date: string;
  rating: number;
  comment_preview: string;
}

export interface CarReviews {
  has_reviews: boolean;
  message?: string;
  total_reviews?: number;
  average_rating?: number;
  recent_reviews?: CarReview[];
  rating_breakdown?: Record<string, number>;
  recent_reviews_count?: number;
}

export interface CarMaintenance {
  insurance_valid: boolean;
  pollution_valid: boolean;
  last_serviced_date: string;
  insurance_expiry_days: number;
  pollution_expiry_days: number;
  last_serviced_days_ago: number;
  service_frequency_months: number;
}

export interface CarMetadata {
  car_id: number;
  car_no: string;
  brand: string;
  model: string;
  color: string;
  category: string;
  seats: number;
  status: string;
  mileage: number;
  fuel_type: string;
  transmission: string;
  features: string[];
  use_cases: string[];
  available: boolean;
  manufacture_year: number;
  price_per_hour: number;
  price_per_day: number;
  primary_image: string;
  image_count: number;
  reviews: CarReviews;
  maintenance: CarMaintenance;
  doc_type: string;
  content_hash: string;
  embedding_version: string;
  kilometer_limit_per_hour: number;
}

export interface CarEmbedding {
  car_id: number;
  score: number;
  brand: string;
  model: string;
  price_per_hour: number;
  metadata: CarMetadata;
}

export interface DocumentMetadata {
  tags?: string[];
  version?: string;
  doc_type: string;
  is_active?: boolean;
  master_id?: number;
  created_at?: string;
  section_id?: number;
  chunk_index?: number;
  content_type?: string;
  total_chunks?: number;
  section_order?: number;
  section_title?: string;
  effective_from?: string;
  local_chunk_index?: number;
}

export interface DocumentEmbedding {
  doc_id: number;
  score: number;
  doc_type: string;
  title: string;
  chunk_index: number;
  content_preview: string;
  metadata: DocumentMetadata;
}

// ==================== Recommendation Types ====================

export interface Recommendation {
  car_id: number;
  score: number;
  reason: string;
  metadata: CarMetadata;
}

export interface RecommendationResponse {
  recommendations: Recommendation[];
  based_on: string[];
  generated_at: string;
  expires_at: string;
  confidence_score?: number;
}
