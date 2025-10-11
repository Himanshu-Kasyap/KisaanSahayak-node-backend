# KisaanSahayak Marketplace Backend

A Node.js and MongoDB-based REST API for the KisaanSahayak marketplace platform, enabling farmers to list products and buyers to search and browse agricultural products and services.

## Features

- 🌾 Product listing management for farmers
- 🔍 Advanced search and filtering capabilities
- 📂 Category-based organization (crops, fertilizers, seeds, services, machinery, storage)
- 📸 Image upload and management
- 📱 Contact information management
- 🚀 RESTful API with proper error handling
- 🔒 Security middleware and rate limiting
- 📊 Performance optimizations

## Tech Stack

- **Runtime**: Node.js (>=16.0.0)
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **File Upload**: Multer with Sharp for image processing
- **Security**: Helmet, CORS, Rate Limiting
- **Testing**: Jest with Supertest
- **Development**: Nodemon for hot reloading

## Project Structure

```
marketplace-backend/
├── src/
│   ├── controllers/     # HTTP request handlers
│   ├── services/        # Business logic layer
│   ├── repositories/    # Data access layer
│   ├── models/          # Mongoose schemas
│   ├── middleware/      # Express middleware
│   ├── routes/          # API route definitions
│   ├── utils/           # Utility functions
│   ├── config/          # Configuration files
│   ├── scripts/         # Database seeding scripts
│   └── app.js           # Main application file
├── uploads/             # File upload directory
├── tests/               # Test files
├── package.json
├── .env.example
└── README.md
```

## Quick Start

### Prerequisites

- Node.js (>=16.0.0)
- MongoDB (local or cloud instance)
- npm or yarn package manager

### Installation

1. **Clone and navigate to the project**
   ```bash
   cd marketplace-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` file with your configuration:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/kisaan-marketplace
   CORS_ORIGIN=http://localhost:3000
   ```

4. **Start MongoDB**
   Make sure MongoDB is running on your system or update the `MONGODB_URI` to point to your MongoDB instance.

5. **Run the application**
   
   Development mode (with hot reloading):
   ```bash
   npm run dev
   ```
   
   Production mode:
   ```bash
   npm start
   ```

6. **Verify installation**
   Visit `http://localhost:5000/health` to check if the API is running.

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment mode | `development` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/kisaan-marketplace` |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:3000` |
| `UPLOAD_PATH` | File upload directory | `uploads/images` |
| `MAX_FILE_SIZE` | Maximum file size in bytes | `5242880` (5MB) |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window | `900000` (15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | `100` |

## API Documentation

The API is fully implemented and documented. For comprehensive API documentation, please refer to:

- **[Complete API Documentation](docs/API_DOCUMENTATION.md)** - Detailed endpoint documentation with examples
- **[Error Codes Reference](docs/ERROR_CODES.md)** - Complete error handling guide
- **[Frontend Integration Guide](docs/FRONTEND_INTEGRATION_GUIDE.md)** - Practical integration examples

### Quick API Overview

#### Health Check
- `GET /health` - API health status

#### Products
- `GET /api/products` - Get all products with pagination and filters
- `GET /api/products/:id` - Get specific product by ID
- `POST /api/products` - Create new product listing
- `PUT /api/products/:id` - Update existing product
- `PATCH /api/products/:id/availability` - Update product availability
- `DELETE /api/products/:id` - Delete product listing
- `GET /api/products/category/:category` - Get products by category
- `GET /api/products/seller/:sellerId` - Get products by seller

#### Categories
- `GET /api/categories` - Get all available categories
- `GET /api/categories/stats` - Get category statistics
- `GET /api/categories/:category` - Get specific category
- `POST /api/categories/validate` - Validate category name

#### Search
- `GET /api/search` - Search products with text query and filters
- `GET /api/search/category/:category` - Search within category
- `GET /api/search/location/:location` - Search by location
- `GET /api/search/suggestions` - Get search suggestions
- `POST /api/search/advanced` - Advanced search with complex filters

#### File Upload
- `POST /api/upload/image` - Upload single image
- `POST /api/upload/images` - Upload multiple images
- `GET /api/upload/info/:filename` - Get file information
- `GET /api/upload/config` - Get upload configuration

#### Image Serving
- `GET /api/images/:filename` - Serve uploaded image
- `GET /api/images/thumb/:filename` - Serve image thumbnail
- `DELETE /api/images/:filename` - Delete uploaded image

## Development

### Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run seed` - Seed database with sample data

### Code Style

The project follows standard Node.js conventions:
- Use camelCase for variables and functions
- Use PascalCase for classes and constructors
- Use UPPER_SNAKE_CASE for constants
- Add JSDoc comments for functions and classes

## Contributing

1. Follow the existing code structure and patterns
2. Add tests for new features
3. Update documentation as needed
4. Ensure all tests pass before submitting

## License

MIT License - see LICENSE file for details

## Support

For issues and questions, please refer to the project documentation or create an issue in the repository.