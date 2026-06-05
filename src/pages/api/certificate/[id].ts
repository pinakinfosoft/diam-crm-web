import https from 'https';
import zlib from 'zlib';

interface NextApiRequest {
    query: {
        [key: string]: string | string[] | undefined;
    };
    method?: string;
}

interface NextApiResponse {
    setHeader: (name: string, value: string) => void;
    status: (code: number) => NextApiResponse;
    json: (data: any) => void;
    end: () => void;
}

interface CertificateData {
    'REPORT NUMBER'?: string;
    'REPORT DATE'?: string;
    'SHAPE AND CUT'?: string;
    'CARAT WEIGHT'?: string;
    'COLOR GRADE'?: string;
    'CLARITY GRADE'?: string;
    'POLISH'?: string;
    'SYMMETRY'?: string;
    'Measurements'?: string;
    'Table Size'?: string;
    'Total Depth'?: string;
    'Crown Height'?: string;
    'Pavilion Depth'?: string;
    'Girdle Thickness'?: string;
    'Culet'?: string;
    'FLUORESCENCE'?: string;
    'Inscription(s)'?: string;
    'COMMENTS'?: string;
    'DESCRIPTION'?: string;
    'REPORT1_PDF'?: string;
    'PDF_FLAG'?: string;
    [key: string]: string | undefined;
}

function fetchCertificate(printno: string): Promise<CertificateData[] | { error: string; note?: string }> {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'api.igi.org',
            path: `/ReportDetail.php?Printno=${printno}`,
            method: 'GET' as const,
            headers: {
                'Host': 'api.igi.org',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Accept': '*/*',
                'Accept-Encoding': 'gzip, deflate, br',
                'Connection': 'keep-alive',
                'vihaaInfotech': 'true'
            },
            rejectUnauthorized: false
        };

        const request = https.request(options, (response) => {
            const chunks: Buffer[] = [];
            let stream: NodeJS.ReadableStream = response;
            const encoding = response.headers['content-encoding'];

            if (encoding === 'gzip') {
                stream = response.pipe(zlib.createGunzip());
            } else if (encoding === 'deflate') {
                stream = response.pipe(zlib.createInflate());
            } else if (encoding === 'br') {
                stream = response.pipe(zlib.createBrotliDecompress());
            }

            stream.on('data', (chunk: Buffer) => {
                chunks.push(chunk);
            });

            stream.on('end', () => {
                const buffer = Buffer.concat(chunks);
                const data = buffer.toString('utf8');

                try {
                    const jsonData = JSON.parse(data);
                    resolve(jsonData);
                } catch (error) {
                    resolve({
                        error: 'Invalid response format',
                        note: 'API returned non-JSON response'
                    });
                }
            });

            stream.on('error', (error: Error) => {
                reject(error);
            });
        });

        request.on('error', (error: Error) => {
            reject(error);
        });

        request.on('timeout', () => {
            request.destroy();
            reject(new Error('Request to IGI API timed out. Please try again.'));
        });

        request.setTimeout(45000);
        request.end();
    });
}

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse
) {
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS, HEAD');
    res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
    );
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');

    if (req.method === 'OPTIONS') {
        res.status(200).end();

        return;
    }

    const { id } = req.query;

    if (!id || typeof id !== 'string') {
        res.status(400).json({
            error: 'Missing certificate number',
            details: 'Please provide a certificate number'
        });

        return;
    }

    try {
        const data = await fetchCertificate(id);
        res.status(200).json(data);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        res.status(500).json({
            error: 'Failed to fetch certificate',
            details: errorMessage
        });
    }
}
