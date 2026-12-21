/**
 * DEPRECATED - SWASTHYA AI SYSTEM UTILITY
 * 
 * This mockApi simulation file has been DEPRECATED and SUPERSEDED.
 * All React pages and components consume real microservices via api.js:
 * 
 * - API Gateway: http://localhost:8090/api/v1
 * - Auth Service: http://localhost:8081 (authdb)
 * - Patient Service: http://localhost:8082 (healthdb)
 * - Doctor Service: http://localhost:8083 (healthdb)
 * - Triage Service: http://localhost:8084 (healthdb)
 * - Appointment Service: http://localhost:8085 (healthdb)
 * - Consultation Service: http://localhost:8086 (healthdb)
 * - Prescription Service: http://localhost:8087 (healthdb)
 */

export const mockApi = {
  deprecated: true,
  message: 'Mock API is deprecated. All frontend components connect to real Spring Boot microservices via api.js.'
};

export default mockApi;
