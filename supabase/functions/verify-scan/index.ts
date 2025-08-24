import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js";

serve (async (req) => {
    const { requestId, userId } = await req.json();

    const supabase = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { error } = await supabase
        .from("borrow_requests")
        .update({status: "borrowed"})
        .eq("id", requestId)
        .eq("borrower_id", userId);

    if(error){
        return new Response(JSON.stringify({ error: error.message}),{
            status: 400,
        });
    }

    return new Response(JSON.stringify({ message: "Status updated!"}),{
        status:200,
    });
});