export async function POST() {
  return Response.json(
    { error: "Photo analysis is not implemented yet." },
    { status: 501 },
  );
}
