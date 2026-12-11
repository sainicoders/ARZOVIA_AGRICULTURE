# DigitalOcean Spaces image storage

The backend supports Cloudinary, S3-compatible DigitalOcean Spaces, and local product image storage. Set `IMAGE_STORAGE_PROVIDER` to select the provider; `STORAGE_DRIVER` remains supported as a legacy fallback.

## Cloudinary (production)

Set the following variables in the backend environment (including AWS-hosted production environments). Keep the API key and secret out of frontend variables and source control:

```env
CLOUDINARY_CLOUD_NAME=diwz1xgt7
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
IMAGE_STORAGE_PROVIDER=cloudinary
```

Uploads are sent from backend memory storage into `arzovia-agriculture/products`. The API key and secret are never returned to the frontend. New uploads use Cloudinary only when `IMAGE_STORAGE_PROVIDER=cloudinary`; existing Spaces and local URLs remain usable. Add the actual API key and secret in the backend deployment environment before enabling Cloudinary uploads.

## 1. Create a Space

In DigitalOcean, create a Space in your chosen region. Enable the CDN if desired. Create Spaces access keys with access limited to this Space where possible. For public product images, configure the bucket/object read access according to your storefront needs. Never put the secret key in the frontend.

## 2. Configure backend environment

Set these values in the backend production environment (not in Vite/frontend variables):

```env
STORAGE_DRIVER=spaces
DO_SPACES_REGION=nyc3
DO_SPACES_ENDPOINT=https://nyc3.digitaloceanspaces.com
DO_SPACES_BUCKET=your-bucket-name
DO_SPACES_KEY=your-spaces-access-key
DO_SPACES_SECRET=your-spaces-secret-key
DO_SPACES_CDN_URL=https://your-bucket.nyc3.cdn.digitaloceanspaces.com
MAX_FILE_SIZE_MB=5
```

Use the endpoint and region matching the Space's actual region. `DO_SPACES_CDN_URL` is optional; if omitted, the backend builds the object URL from the endpoint and bucket. Confirm public read access for product images, or use a private-bucket signed-URL design before storing private assets.

## 3. Install and deploy

From `backend/`, run `npm install` (the AWS SDK dependency is declared in `package.json`) and redeploy/restart the backend. Do not use `npm ci` with an old lockfile; regenerate the lockfile using `npm install` in your deployment environment.

## 4. What happens

- Admin product image uploads are validated as JPG, PNG or WEBP and limited by `MAX_FILE_SIZE_MB`.
- The backend uploads image bytes directly to Spaces.
- MongoDB stores the returned public image URL in `Product.imageUrl`.
- The frontend already supports absolute image URLs, so no frontend secret or bucket credential is needed.
- Existing `/uploads/...` images continue to be served by the backend and are not automatically migrated.
- Existing DigitalOcean Spaces URLs remain unchanged when selecting Cloudinary for new uploads.

## 5. Security and operations

- Keep `DO_SPACES_SECRET` only in backend environment variables.
- Use a dedicated Spaces key and rotate it if exposed.
- Configure the Space/CDN CORS policy for your production frontend origin if browser-based image access or uploads require it. Uploads in this implementation go through the backend, so browser-to-Space upload CORS is not required.
- Back up MongoDB separately; the bucket stores image files, not product records.
- Replacing/deleting a Cloudinary image removes the old asset only after the product database update succeeds and only when no other product references its public ID. Spaces assets are not automatically removed.
