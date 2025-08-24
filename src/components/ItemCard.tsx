import Link from "next/link";

export default function ItemCard({ item }: { item: any }) {
    return (
      <Link href={`/item/${item.id}`} className="block">
      <div className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition">
        
        {/* Image */}
        {item.media_url ? (
          <div className="w-full h-40 sm:h-48 bg-gray-100 flex items-center justify-center">
            <img
              src={item.media_url}
              alt={item.name}
              className="h-full object-contain transition duration-300 ease-in-out"
            />
          </div>
        ) : (
          <div className="w-full h-40 sm:h-48 bg-gray-200 flex items-center justify-center text-gray-500 text-sm">
            No Image
          </div>
        )}
  
        {/* Item Info */}
        <div className="p-4 space-y-1">
          <h3
            className="text-lg font-semibold text-gray-900 truncate"
            title={item.name}
          >
            {item.name}
          </h3>
          <p className="text-sm text-gray-500">Category: {item.category}</p>
          {item.price && (
            <p className="text-sm text-purple-700 font-medium">₹{item.price}</p>
          )}
        </div>
      </div>
      </Link>
    );
  }
  