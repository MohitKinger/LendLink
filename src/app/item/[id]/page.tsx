'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { Session } from 'inspector/promises';

export default function ItemDetailPage(){
    const {id} = useParams();
    const router = useRouter();
    const [item, setItem] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [borrowLoading, setBorrowLoading] = useState(false);

    useEffect(() => {
        const fetchItem = async () =>{
            const { data,error } = await supabase.from('items').select('*').eq('id',id).single();
            if (error) console.error(error);
            else setItem(data);
            setLoading(false);
        };

        fetchItem();
    }, [id]);

    const handleBorrow = async () =>{
        setBorrowLoading(true);

        const{
            data: {user},
            error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
            alert("Please log in first.");
            setBorrowLoading(false);
            return;
        }

        const { error } = await supabase.from('borrow_requests').insert([
            {
                item_id: id,
                borrower_id: user.id,
                lender_id: item.lender_id,
                status: 'requested',
            },
        ]);

        setBorrowLoading(false);

        if(error){
            alert('Error requesting item: ' + error.message);
        }else{
            alert('✅ Borrow request sent!');
            router.push('/dashboard');
        }
    };

    if(loading) return <p className='text-center mt-10'>Loading...</p>;
    if(!item) return <p className='text-center mt-10'>Item not found</p>;


    return(
        <div className='max-w-3xl mx-auto py-10 px-4 space-y-6'>
            <img
            src={item.media_url}
            alt={item.name}
            className="w-full h-64 object-contain rounded-xl"
            />

            <h1 className="text-3xl font-bold">{item.name}</h1>
            <p className="text-gray-600">Category: {item.category}</p>
            <p className="text-purple-700 font-semibold text-xl">₹{item.price}</p>
            <p className="mt-4 text-gray-700">{item.description}</p>

            <button 
            onClick={handleBorrow}
            className="mt-6 bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded text-sm"
            disabled={borrowLoading}
            >
                {borrowLoading ? 'Requesting...' : 'Borrow This Item'}
            </button>
        </div>
    );
}