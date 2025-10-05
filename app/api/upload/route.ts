import { NextRequest, NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import { join } from 'path';

export async function POST(request: NextRequest) {
  try {
    const data = await request.formData();
    const file: File | null = data.get('file') as unknown as File;
    const type = data.get('type') as string; // 'video' or 'document'

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Determine the upload directory based on type
    const uploadDir = type === 'video' ? 'data/videos' : 'data/documents';
    const filePath = join(process.cwd(), uploadDir, file.name);

    // Write the file
    await writeFile(filePath, buffer);

    // Return the relative path for storage in database
    const relativePath = `/${uploadDir}/${file.name}`;

    return NextResponse.json({ 
      success: true, 
      path: relativePath,
      filename: file.name 
    });
  } catch (error) {
    console.error('Error uploading file:', error);
    return NextResponse.json({ error: 'Failed to upload file' }, { status: 500 });
  }
}