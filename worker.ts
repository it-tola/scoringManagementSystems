export default {
	async fetch ( request: Request, env: any ): Promise<Response>
	{
		const url = new URL( request.url );

		try
		{
			let response = await env.ASSETS.fetch( request );

			if ( response.status === 404 )
			{
				const indexUrl = new URL( '/index.html', url.origin );
				response = await env.ASSETS.fetch( indexUrl.toString() );
			}

			return response;
		} catch ( e )
		{
			const indexUrl = new URL( '/index.html', url.origin );
			return await env.ASSETS.fetch( indexUrl.toString() );
		}
	}
}