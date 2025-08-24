'use client';

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import { toast } from "sonner";

export async function requireLogin(router: any){
    const { data } = await supabase.auth.getUser()

    if( !data.user){
        toast.warning("You must be logged in to continue.")
        router.push('/profile')
        return null
    }

    return data.user
}