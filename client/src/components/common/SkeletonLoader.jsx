// Skeleton loader components for better loading UX

export const ProductCardSkeleton = () => (
  <div className="bg-white rounded-xl shadow-md p-4 animate-pulse">
    <div className="bg-gray-200 h-48 rounded-lg mb-4"></div>
    <div className="bg-gray-200 h-4 rounded w-3/4 mb-2"></div>
    <div className="bg-gray-200 h-4 rounded w-1/2 mb-4"></div>
    <div className="bg-gray-200 h-8 rounded w-full"></div>
  </div>
);

export const ProductGridSkeleton = ({ count = 8 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
    {Array.from({ length: count }).map((_, index) => (
      <ProductCardSkeleton key={index} />
    ))}
  </div>
);

export const TextSkeleton = ({ lines = 3, className = '' }) => (
  <div className={`space-y-2 ${className}`}>
    {Array.from({ length: lines }).map((_, index) => (
      <div
        key={index}
        className="bg-gray-200 h-4 rounded animate-pulse"
        style={{ width: `${100 - index * 10}%` }}
      ></div>
    ))}
  </div>
);

export const ImageSkeleton = ({ className = '' }) => (
  <div className={`bg-gray-200 animate-pulse rounded ${className}`}></div>
);

export const TableSkeleton = ({ rows = 5, columns = 4 }) => (
  <div className="overflow-x-auto">
    <table className="w-full">
      <thead>
        <tr>
          {Array.from({ length: columns }).map((_, index) => (
            <th key={index} className="p-4">
              <div className="bg-gray-200 h-4 rounded animate-pulse"></div>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <tr key={rowIndex} className="border-t">
            {Array.from({ length: columns }).map((_, colIndex) => (
              <td key={colIndex} className="p-4">
                <div className="bg-gray-200 h-4 rounded animate-pulse"></div>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-green-50">
    <div className="text-center">
      <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-green-700 mx-auto mb-4"></div>
      <p className="text-gray-600 font-medium">Loading...</p>
    </div>
  </div>
);

export default {
  ProductCardSkeleton,
  ProductGridSkeleton,
  TextSkeleton,
  ImageSkeleton,
  TableSkeleton,
  PageLoader
};
