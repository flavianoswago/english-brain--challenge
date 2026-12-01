import { NextResponse } from "next/server";
import { createClient } from "../../lib/supabase/server";

const MAX_FILE_SIZE=10*1024*1024;
const TYPES={".pdf":"application/pdf",".docx":"application/vnd.openxmlformats-officedocument.wordprocessingml.document",".pptx":"application/vnd.openxmlformats-officedocument.presentationml.presentation",".xlsx":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"};

export async function POST(request){
  const supabase=await createClient();if(!supabase)return NextResponse.json({error:"Supabase is not configured."},{status:503});
  const {data:{user}}=await supabase.auth.getUser();if(!user)return NextResponse.json({error:"Sign in first."},{status:401});
  if(!["admin","teacher"].includes(user.app_metadata?.role))return NextResponse.json({error:"Teacher or administrator access is required."},{status:403});
  try{
    const form=await request.formData();const file=form.get("file");const title=String(form.get("title")||"").trim();const description=String(form.get("description")||"").trim();const category=String(form.get("category")||"");
    if(!file||typeof file.arrayBuffer!=="function"||!title||title.length>120||description.length>300)return NextResponse.json({error:"Enter a valid title, description and file."},{status:400});
    const ext=`.${String(file.name).toLowerCase().split(".").pop()}`;if(!TYPES[ext])return NextResponse.json({error:"Use a PDF, DOCX, PPTX or XLSX file."},{status:415});if(file.size>MAX_FILE_SIZE)return NextResponse.json({error:"Files must be 10 MB or smaller."},{status:413});
    const safeName=String(file.name).replace(/[^a-zA-Z0-9._-]/g,"-").slice(-120);const objectPath=`${user.id}/${crypto.randomUUID()}-${safeName}`;
    const {error:uploadError}=await supabase.storage.from("learning-materials").upload(objectPath,await file.arrayBuffer(),{contentType:TYPES[ext],upsert:false});if(uploadError)throw uploadError;
    const {data,error}=await supabase.from("learning_materials").insert({title,description,category,file_name:file.name,file_type:ext.slice(1).toUpperCase(),file_size:file.size,object_path:objectPath,owner_id:user.id,is_published:form.get("published")==="on"}).select("id").single();
    if(error){await supabase.storage.from("learning-materials").remove([objectPath]);throw error;}
    return NextResponse.json({id:data.id},{status:201});
  }catch(error){return NextResponse.json({error:error.message?.includes("Bucket")?"The learning-materials storage bucket is not ready. Run the downloads migration.":"The upload could not be saved. Check the migration and try again."},{status:500});}
}
