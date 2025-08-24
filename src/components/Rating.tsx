'use client';

import { useState } from "react";
import {Dialog, DialogContent} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

type Props ={
    open: boolean;
    onClose: () => void;
    itemId: string;
    lenderId: string;
    borrowerId: string;
};

export default function Rating({open, onClose ,itemId,lenderId,borrowerId}: Props){
    const[rating, setRating] = useState(0);
    const[comment, setComment] = useState("");
    const[loading, setLoading] = useState(false);

    const supabase = createClientComponentClient();

    const handleSubmit = async () => {
        setLoading(true);
        const { error } = await supabase.from("ratings").insert([
            {
                item_id: itemId,
                lender_id: lenderId,
                borrower_id: borrowerId,
                rating,
                comment,
            },
        ]);

        setLoading(false);
        if(!error){
            onClose();
        }else{
            alert("Error: " + error.message);
        }
    };


    return(
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="space-y-4">
                <h2 className="text-xl font-semibold">Rate Lender</h2>
                <div className="flex space-x-1">
                    {[1, 2, 3, 4, 5].map((star)=>(
                        <span
                         key={star}
                         className={'cursor-pointer text-2xl ${star <= rating ? "text-yellow-400" : "text-gray-300"}'}
                         onClick={() => setRating(star)}
                         >
                             ★
                         </span>
                    ))}
                </div>
                <Textarea
                   placeholder="Leave a comment (Optional)"
                   value={comment}
                   onChange={(e) => setComment(e.target.value)}
                   />

                   <Button onClick={handleSubmit} disabled={loading || rating === 0}>
                    {loading ? "Submitting..." : "Submit"}
                   </Button>
            </DialogContent>
        </Dialog>
    );

}
