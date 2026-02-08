export interface OSRMResponse {
  code: string;
  routes: Array<{
    geometry: {
      type: "LineString";
      coordinates: [number, number][];
    };
    legs: Array<{
      distance: number;
      duration: number;
      steps: Array<{
        distance: number;
        duration: number;
        geometry: {
          type: "LineString";
          coordinates: [number, number][];
        };
        name: string;
        mode: string;
      }>;
    }>;
    distance: number;
    duration: number;
  }>;
}
