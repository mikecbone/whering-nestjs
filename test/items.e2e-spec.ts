import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

const validBody = {
  category: 'tops',
  colour: 'blue',
  user_id: 'user-123',
  brand: 'Brooks Brothers',
  size: 'M',
  image_url: 'https://example.com/shirt.jpg',
  purchase_date: '2024-01-15',
  purchase_price: 89.99,
};

interface ItemResponse {
  id: string;
  category: string;
  colour: string;
  user_id: string;
  brand: string;
  size: string;
  image_url: string;
  purchase_date: string;
  purchase_price: number;
}

const UNKNOWN_UUID = '00000000-0000-4000-8000-000000000000';

describe('Items (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const createItem = async (): Promise<ItemResponse> => {
    const res = await request(app.getHttpServer()).post('/items').send(validBody).expect(201);
    return res.body as ItemResponse;
  };

  describe('POST /items', () => {
    it('creates an item, generating id and normalising the date', async () => {
      const item = await createItem();

      expect(item.id).toMatch(/^[0-9a-f-]{36}$/);
      expect(item.purchase_date).toBe('2024-01-15T00:00:00.000Z');
      expect(item).toMatchObject({ category: 'tops', colour: 'blue', purchase_price: 89.99 });
    });

    it('400s with per-field messages on an invalid body', async () => {
      const res = await request(app.getHttpServer()).post('/items').send({ category: 'hats' }).expect(400);

      const { message } = res.body as { message: string[] };
      expect(message).toEqual(expect.arrayContaining([expect.stringContaining('category')]));
      expect(message.length).toBeGreaterThan(1); // every missing field reported too
    });

    it('400s on unknown fields', async () => {
      await request(app.getHttpServer())
        .post('/items')
        .send({ ...validBody, foo: 'bar' })
        .expect(400);
    });

    it.each([
      0,
      '01/02/2024',
      '2024-02-30',
      'not-a-date',
      '2024',
      '2024-01',
      '2024-07-15T12:34:56',
      '2024-07-15 12:34:56',
    ])('rejects invalid purchase_date %p', async (purchase_date) => {
      await request(app.getHttpServer())
        .post('/items')
        .send({ ...validBody, purchase_date })
        .expect(400);
    });

    it('accepts a zoned timestamp and normalises it to UTC', async () => {
      const res = await request(app.getHttpServer())
        .post('/items')
        .send({ ...validBody, purchase_date: '2024-07-15T12:34:56+01:00' })
        .expect(201);

      expect((res.body as ItemResponse).purchase_date).toBe('2024-07-15T11:34:56.000Z');
    });

    it.each(['colour', 'user_id', 'brand', 'size'])('rejects whitespace-only %s', async (field) => {
      await request(app.getHttpServer())
        .post('/items')
        .send({ ...validBody, [field]: '   ' })
        .expect(400);
    });

    it('trims surrounding whitespace from strings', async () => {
      const res = await request(app.getHttpServer())
        .post('/items')
        .send({ ...validBody, colour: '  blue  ' })
        .expect(201);

      expect((res.body as ItemResponse).colour).toBe('blue');
    });

    it.each(['ftp://example.com/item.jpg', 'example.com/item.jpg', 'https://user:pass@example.com/item.jpg'])(
      'rejects unsupported image_url %s',
      async (image_url) => {
        await request(app.getHttpServer())
          .post('/items')
          .send({ ...validBody, image_url })
          .expect(400);
      },
    );

    it('sets the Location header on create', async () => {
      const res = await request(app.getHttpServer()).post('/items').send(validBody).expect(201);

      const { id } = res.body as ItemResponse;
      expect(res.headers['location']).toBe(`/items/${id}`);
    });
  });

  describe('GET /items', () => {
    it('returns the { data, count } envelope', async () => {
      await createItem();

      const res = await request(app.getHttpServer()).get('/items').expect(200);

      const { data, count } = res.body as { data: ItemResponse[]; count: number };
      expect(Array.isArray(data)).toBe(true);
      expect(count).toBe(data.length);
    });
  });

  describe('GET /items/:id', () => {
    it('returns a bare item', async () => {
      const item = await createItem();

      const res = await request(app.getHttpServer()).get(`/items/${item.id}`).expect(200);

      expect(res.body).toEqual(item);
    });

    it('400s on a malformed id', async () => {
      await request(app.getHttpServer()).get('/items/not-a-uuid').expect(400);
    });

    it('404s on an unknown id', async () => {
      await request(app.getHttpServer()).get(`/items/${UNKNOWN_UUID}`).expect(404);
    });
  });

  describe('PATCH /items/:id', () => {
    it('updates only the provided fields', async () => {
      const item = await createItem();

      const res = await request(app.getHttpServer()).patch(`/items/${item.id}`).send({ colour: 'red' }).expect(200);

      expect(res.body).toEqual({ ...item, colour: 'red' });
    });

    it('400s on an invalid value', async () => {
      const item = await createItem();

      await request(app.getHttpServer()).patch(`/items/${item.id}`).send({ purchase_price: -5 }).expect(400);
    });

    it('400s when a field is explicitly null', async () => {
      const item = await createItem();

      await request(app.getHttpServer()).patch(`/items/${item.id}`).send({ colour: null }).expect(400);
    });

    it('404s on an unknown id', async () => {
      await request(app.getHttpServer()).patch(`/items/${UNKNOWN_UUID}`).send({ colour: 'red' }).expect(404);
    });
  });

  describe('DELETE /items/:id', () => {
    it('204s with no body, then 404s on repeat', async () => {
      const item = await createItem();

      const res = await request(app.getHttpServer()).delete(`/items/${item.id}`).expect(204);
      expect(res.body).toEqual({});

      await request(app.getHttpServer()).delete(`/items/${item.id}`).expect(404);
    });
  });
});
