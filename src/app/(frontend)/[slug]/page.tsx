import type { Metadata } from 'next'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload, type RequiredDataFromCollectionSlug } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import { homeStatic } from '@/endpoints/seed/home-static'

import { FormBlock, type FormBlockType } from '@/blocks/Form/Component'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { RenderHero } from '@/heros/RenderHero'
import { generateMeta } from '@/utilities/generateMeta'
import PageClient from './page.client'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { HOME_SLUGS, isHomeSlug } from '@/utilities/homeSlug'
import { permanentRedirect } from 'next/navigation'

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const pages = await payload.find({
    collection: 'pages',
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: {
      slug: true,
    },
  })

  const params = pages.docs
    ?.filter((doc) => {
      return !isHomeSlug(doc.slug)
    })
    .map(({ slug }) => {
      return { slug }
    })

  return params
}

type Args = {
  params: Promise<{
    slug?: string
  }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { slug } = await paramsPromise
  // Decode to support slugs with special characters
  const decodedSlug = slug ? decodeURIComponent(slug) : ''
  // La portada solo vive en «/»: /inicio y /home llevan ahí
  if (isHomeSlug(decodedSlug)) permanentRedirect('/')
  const url = '/' + decodedSlug
  let page: RequiredDataFromCollectionSlug<'pages'> | null

  page = await queryPageBySlug({
    slug: decodedSlug,
  })

  // Remove this code once your website is seeded
  if (!page && !decodedSlug) {
    page = homeStatic
  }

  if (!page) {
    return <PayloadRedirects url={url} />
  }

  const { hero, layout } = page

  // En la portada de contacto el formulario va al lado del título, no debajo
  const contactForm =
    hero.type === 'lowImpact' && hero.tone === 'contacto'
      ? layout.find((block) => block.blockType === 'formBlock')
      : undefined

  return (
    <article>
      <PageClient />
      {/* Allows redirects for valid pages too */}
      <PayloadRedirects disableNotFound url={url} />

      {draft && <LivePreviewListener />}

      <RenderHero
        {...hero}
        aside={contactForm && <FormBlock {...(contactForm as unknown as FormBlockType)} embedded />}
      />
      <RenderBlocks blocks={layout.filter((block) => block !== contactForm)} />
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug } = await paramsPromise
  // Decode to support slugs with special characters
  const decodedSlug = slug ? decodeURIComponent(slug) : ''
  const page = await queryPageBySlug({
    slug: decodedSlug,
  })

  return generateMeta({ doc: page })
}

const queryPageBySlug = cache(async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'pages',
    draft,
    limit: 1,
    pagination: false,
    overrideAccess: draft,
    // Sin slug es la portada: la página con slug «inicio» o «home»
    where: slug ? { slug: { equals: slug } } : { slug: { in: [...HOME_SLUGS] } },
  })

  return result.docs?.[0] || null
})
