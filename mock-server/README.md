DermaPredict mock server

This simple Express server provides a mock `/api/analyze` endpoint for local frontend testing.

Run:

```bash
# from project root
npm run mock-server
```

Request:
- POST `/api/analyze` (multipart/form-data or application/json)
  - `image` (file) optional
  - `bodyLocation` optional
  - `notes` optional

Response: JSON matching the frontend `AnalysisResult` mock format.
