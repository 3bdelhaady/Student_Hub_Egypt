import { test } from 'node:test';
import assert from 'node:assert/strict';
import { siteMediaUrl, siteMediaUrls } from '../src/modules/shared/site-url';
test('catalog media stored on the retired host renders from the current domain', () => {
  assert.equal(
    siteMediaUrl('https://student-hub-egypt.vercel.app/catalog/meal.svg'),
    'https://studenthubeg.tech/catalog/meal.svg',
  );
  assert.equal(
    siteMediaUrl('https://student-hub-egypt.vercel.app/catalog/housing.svg?v=2'),
    'https://studenthubeg.tech/catalog/housing.svg?v=2',
  );
  assert.deepEqual(
    siteMediaUrls([
      'https://student-hub-egypt.vercel.app/catalog/meal.svg',
      'https://studenthubeg.tech/catalog/meal.svg',
    ]),
    ['https://studenthubeg.tech/catalog/meal.svg', 'https://studenthubeg.tech/catalog/meal.svg'],
  );
});
test('current host, other hosts, relative paths and empty values are left alone', () => {
  for (const value of [
    'https://studenthubeg.tech/catalog/meal.svg',
    'https://www.studenthubeg.tech/catalog/meal.svg',
    'https://images.example.com/meal.jpg',
    '/catalog/meal.svg',
    '',
  ])
    assert.equal(siteMediaUrl(value), value);
});
