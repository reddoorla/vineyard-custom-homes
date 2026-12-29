import type * as prismic from "@prismicio/client";

type Simplify<T> = { [KeyType in keyof T]: T[KeyType] };


type PickContentRelationshipFieldData<
	TRelationship extends prismic.CustomTypeModelFetchCustomTypeLevel1 | prismic.CustomTypeModelFetchCustomTypeLevel2 | prismic.CustomTypeModelFetchGroupLevel1 | prismic.CustomTypeModelFetchGroupLevel2,
	TData extends Record<string, prismic.AnyRegularField | prismic.GroupField | prismic.NestedGroupField | prismic.SliceZone>,
	TLang extends string
> = |
	// Content relationship fields
	{
		[TSubRelationship in Extract<
			TRelationship["fields"][number], prismic.CustomTypeModelFetchContentRelationshipLevel1
		> as TSubRelationship["id"]]:
			ContentRelationshipFieldWithData<TSubRelationship["customtypes"], TLang>;
	} &
	// Group
	{
		[TGroup in Extract<
			TRelationship["fields"][number], prismic.CustomTypeModelFetchGroupLevel1 | prismic.CustomTypeModelFetchGroupLevel2
		> as TGroup["id"]]:
			TData[TGroup["id"]] extends prismic.GroupField<infer TGroupData>
				? prismic.GroupField<PickContentRelationshipFieldData<TGroup, TGroupData, TLang>>
				: never
	} &
	// Other fields
	{
		[TFieldKey in Extract<TRelationship["fields"][number], string>]:
			TFieldKey extends keyof TData ? TData[TFieldKey] : never;
	};

type ContentRelationshipFieldWithData<
	TCustomType extends readonly (prismic.CustomTypeModelFetchCustomTypeLevel1 | string)[] | readonly (prismic.CustomTypeModelFetchCustomTypeLevel2 | string)[],
	TLang extends string = string
> = {
	[ID in Exclude<TCustomType[number], string>["id"]]:
		prismic.ContentRelationshipField<
			ID,
			TLang,
			PickContentRelationshipFieldData<
				Extract<TCustomType[number], { id: ID }>,
				Extract<prismic.Content.AllDocumentTypes, { type: ID }>["data"],
				TLang
			>
		>
}[Exclude<TCustomType[number], string>["id"]];

/**
 * Content for About page documents
 */
interface AboutDocumentData {
	/**
	 * Hero image (shown until the video plays; a frame from the video's opening avoids a jump) field in *About page*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: about.hero_image
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	hero_image: prismic.ImageField<never>;
	
	/**
	 * Hero Vimeo ID field in *About page*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: The number in the video's Vimeo link, e.g. 1082670713. Empty keeps today's video.
	 * - **API ID Path**: about.hero_vimeo_id
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	hero_vimeo_id: prismic.KeyTextField;
}

/**
 * About page document from Prismic
 *
 * - **API ID**: `about`
 * - **Repeatable**: `false`
 * - **Documentation**: https://prismic.io/docs/content-modeling
 *
 * @typeParam Lang - Language API ID of the document.
 */
export type AboutDocument<Lang extends string = string> = prismic.PrismicDocumentWithoutUID<Simplify<AboutDocumentData>, "about", Lang>;

/**
 * Item in *contractor testimonials → testimonials*
 */
export interface ContractorTestimonialsDocumentDataTestimonialsItem {
	/**
	 * testimonial field in *contractor testimonials → testimonials*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: contractorTestimonials.testimonials[].testimonial
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	testimonial: prismic.KeyTextField;
	
	/**
	 * attribution field in *contractor testimonials → testimonials*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: contractorTestimonials.testimonials[].attribution
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	attribution: prismic.KeyTextField;
	
	/**
	 * attribution subheader field in *contractor testimonials → testimonials*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: contractorTestimonials.testimonials[].attribution_subheader
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	attribution_subheader: prismic.KeyTextField;
}

type ContractorTestimonialsDocumentDataSlicesSlice = never

/**
 * Content for contractor testimonials documents
 */
interface ContractorTestimonialsDocumentData {
	/**
	 * testimonials field in *contractor testimonials*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: contractorTestimonials.testimonials[]
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	testimonials: prismic.GroupField<Simplify<ContractorTestimonialsDocumentDataTestimonialsItem>>;
	
	/**
	 * Slice Zone field in *contractor testimonials*
	 *
	 * - **Field Type**: Slice Zone
	 * - **Placeholder**: *None*
	 * - **API ID Path**: contractorTestimonials.slices[]
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/slices
	 */
	slices: prismic.SliceZone<ContractorTestimonialsDocumentDataSlicesSlice>;/**
	 * Meta Title field in *contractor testimonials*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: A title of the page used for social media and search engines
	 * - **API ID Path**: contractorTestimonials.meta_title
	 * - **Tab**: SEO & Metadata
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	meta_title: prismic.KeyTextField;
	
	/**
	 * Meta Description field in *contractor testimonials*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: A brief summary of the page
	 * - **API ID Path**: contractorTestimonials.meta_description
	 * - **Tab**: SEO & Metadata
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	meta_description: prismic.KeyTextField;
	
	/**
	 * Meta Image field in *contractor testimonials*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: contractorTestimonials.meta_image
	 * - **Tab**: SEO & Metadata
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	meta_image: prismic.ImageField<never>;
}

/**
 * contractor testimonials document from Prismic
 *
 * - **API ID**: `contractorTestimonials`
 * - **Repeatable**: `false`
 * - **Documentation**: https://prismic.io/docs/content-modeling
 *
 * @typeParam Lang - Language API ID of the document.
 */
export type ContractorTestimonialsDocument<Lang extends string = string> = prismic.PrismicDocumentWithoutUID<Simplify<ContractorTestimonialsDocumentData>, "contractorTestimonials", Lang>;

/**
 * Item in *form replies → replies*
 */
export interface FormRepliesDocumentDataRepliesItem {
	/**
	 * form field in *form replies → replies*
	 *
	 * - **Field Type**: Select
	 * - **Placeholder**: Pick the form this reply answers — one row per form
	 * - **API ID Path**: form_replies.replies[].form_type
	 * - **Documentation**: https://prismic.io/docs/fields/select
	 */
	form_type: prismic.SelectField<"contact" | "inquiry" | "newsletter" | "rsvp" | "reserve">;
	
	/**
	 * subject field in *form replies → replies*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: Subject line of the email the visitor receives
	 * - **API ID Path**: form_replies.replies[].subject
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	subject: prismic.KeyTextField;
	
	/**
	 * body field in *form replies → replies*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: What the visitor reads. Bold, italic, links and lists are sent; other formatting is not.
	 * - **API ID Path**: form_replies.replies[].body
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	body: prismic.RichTextField;
}

/**
 * Content for form replies documents
 */
interface FormRepliesDocumentData {
	/**
	 * replies field in *form replies*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: form_replies.replies[]
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	replies: prismic.GroupField<Simplify<FormRepliesDocumentDataRepliesItem>>;
	
	/**
	 * signature field in *form replies*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: Sign-off appended to every reply, whatever the form
	 * - **API ID Path**: form_replies.signature
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	signature: prismic.RichTextField;
}

/**
 * form replies document from Prismic
 *
 * - **API ID**: `form_replies`
 * - **Repeatable**: `false`
 * - **Documentation**: https://prismic.io/docs/content-modeling
 *
 * @typeParam Lang - Language API ID of the document.
 */
export type FormRepliesDocument<Lang extends string = string> = prismic.PrismicDocumentWithoutUID<Simplify<FormRepliesDocumentData>, "form_replies", Lang>;

type GalleryDocumentDataSlicesSlice = never

/**
 * Content for gallery documents
 */
interface GalleryDocumentData {
	/**
	 * testimonial field in *gallery*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: gallery.testimonial
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	testimonial: prismic.KeyTextField;
	
	/**
	 * testimonial attribution field in *gallery*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: gallery.testimonial_attribution
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	testimonial_attribution: prismic.KeyTextField;
	
	/**
	 * title field in *gallery*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: gallery.title
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	title: prismic.KeyTextField;
	
	/**
	 * Hero image (shown until the video plays; a frame from the video's opening avoids a jump) field in *gallery*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: gallery.hero_image
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	hero_image: prismic.ImageField<never>;
	
	/**
	 * Hero Vimeo ID field in *gallery*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: The number in the video's Vimeo link, e.g. 1092190178. Empty keeps today's video.
	 * - **API ID Path**: gallery.hero_vimeo_id
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	hero_vimeo_id: prismic.KeyTextField;
	
	/**
	 * project one field in *gallery*
	 *
	 * - **Field Type**: Content Relationship
	 * - **Placeholder**: *None*
	 * - **API ID Path**: gallery.project_one
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/content-relationship
	 */
	project_one: prismic.ContentRelationshipField<"project">;
	
	/**
	 * project two field in *gallery*
	 *
	 * - **Field Type**: Content Relationship
	 * - **Placeholder**: *None*
	 * - **API ID Path**: gallery.project_two
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/content-relationship
	 */
	project_two: prismic.ContentRelationshipField<"project">;
	
	/**
	 * project three field in *gallery*
	 *
	 * - **Field Type**: Content Relationship
	 * - **Placeholder**: *None*
	 * - **API ID Path**: gallery.project_three
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/content-relationship
	 */
	project_three: prismic.ContentRelationshipField<"project">;
	
	/**
	 * project four field in *gallery*
	 *
	 * - **Field Type**: Content Relationship
	 * - **Placeholder**: *None*
	 * - **API ID Path**: gallery.project_four
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/content-relationship
	 */
	project_four: prismic.ContentRelationshipField<"project">;
	
	/**
	 * project five field in *gallery*
	 *
	 * - **Field Type**: Content Relationship
	 * - **Placeholder**: *None*
	 * - **API ID Path**: gallery.project_five
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/content-relationship
	 */
	project_five: prismic.ContentRelationshipField<"project">;
	
	/**
	 * project six field in *gallery*
	 *
	 * - **Field Type**: Content Relationship
	 * - **Placeholder**: *None*
	 * - **API ID Path**: gallery.project_six
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/content-relationship
	 */
	project_six: prismic.ContentRelationshipField<"project">;
	
	/**
	 * project seven field in *gallery*
	 *
	 * - **Field Type**: Content Relationship
	 * - **Placeholder**: *None*
	 * - **API ID Path**: gallery.project_seven
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/content-relationship
	 */
	project_seven: prismic.ContentRelationshipField<"project">;
	
	/**
	 * project eight field in *gallery*
	 *
	 * - **Field Type**: Content Relationship
	 * - **Placeholder**: *None*
	 * - **API ID Path**: gallery.project_eight
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/content-relationship
	 */
	project_eight: prismic.ContentRelationshipField<"project">;
	
	/**
	 * project nine field in *gallery*
	 *
	 * - **Field Type**: Content Relationship
	 * - **Placeholder**: *None*
	 * - **API ID Path**: gallery.project_nine
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/content-relationship
	 */
	project_nine: prismic.ContentRelationshipField<"project">;
	
	/**
	 * project ten field in *gallery*
	 *
	 * - **Field Type**: Content Relationship
	 * - **Placeholder**: *None*
	 * - **API ID Path**: gallery.project_ten
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/content-relationship
	 */
	project_ten: prismic.ContentRelationshipField<"project">;
	
	/**
	 * Slice Zone field in *gallery*
	 *
	 * - **Field Type**: Slice Zone
	 * - **Placeholder**: *None*
	 * - **API ID Path**: gallery.slices[]
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/slices
	 */
	slices: prismic.SliceZone<GalleryDocumentDataSlicesSlice>;/**
	 * Meta Title field in *gallery*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: A title of the page used for social media and search engines
	 * - **API ID Path**: gallery.meta_title
	 * - **Tab**: SEO & Metadata
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	meta_title: prismic.KeyTextField;
	
	/**
	 * Meta Description field in *gallery*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: A brief summary of the page
	 * - **API ID Path**: gallery.meta_description
	 * - **Tab**: SEO & Metadata
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	meta_description: prismic.KeyTextField;
	
	/**
	 * Meta Image field in *gallery*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: gallery.meta_image
	 * - **Tab**: SEO & Metadata
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	meta_image: prismic.ImageField<never>;
}

/**
 * gallery document from Prismic
 *
 * - **API ID**: `gallery`
 * - **Repeatable**: `false`
 * - **Documentation**: https://prismic.io/docs/content-modeling
 *
 * @typeParam Lang - Language API ID of the document.
 */
export type GalleryDocument<Lang extends string = string> = prismic.PrismicDocumentWithoutUID<Simplify<GalleryDocumentData>, "gallery", Lang>;

/**
 * Item in *instagram features → feature*
 */
export interface InstagramFeaturesDocumentDataFeatureItem {
	/**
	 * image field in *instagram features → feature*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: instagram_features.feature[].image
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	image: prismic.ImageField<never>;
	
	/**
	 * url field in *instagram features → feature*
	 *
	 * - **Field Type**: Link
	 * - **Placeholder**: *None*
	 * - **API ID Path**: instagram_features.feature[].url
	 * - **Documentation**: https://prismic.io/docs/fields/link
	 */
	url: prismic.LinkField<string, string, unknown, prismic.FieldState, never>;
}

type InstagramFeaturesDocumentDataSlicesSlice = never

/**
 * Content for instagram features documents
 */
interface InstagramFeaturesDocumentData {
	/**
	 * feature field in *instagram features*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: instagram_features.feature[]
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	feature: prismic.GroupField<Simplify<InstagramFeaturesDocumentDataFeatureItem>>;
	
	/**
	 * Slice Zone field in *instagram features*
	 *
	 * - **Field Type**: Slice Zone
	 * - **Placeholder**: *None*
	 * - **API ID Path**: instagram_features.slices[]
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/slices
	 */
	slices: prismic.SliceZone<InstagramFeaturesDocumentDataSlicesSlice>;/**
	 * Meta Title field in *instagram features*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: A title of the page used for social media and search engines
	 * - **API ID Path**: instagram_features.meta_title
	 * - **Tab**: SEO & Metadata
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	meta_title: prismic.KeyTextField;
	
	/**
	 * Meta Description field in *instagram features*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: A brief summary of the page
	 * - **API ID Path**: instagram_features.meta_description
	 * - **Tab**: SEO & Metadata
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	meta_description: prismic.KeyTextField;
	
	/**
	 * Meta Image field in *instagram features*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: instagram_features.meta_image
	 * - **Tab**: SEO & Metadata
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	meta_image: prismic.ImageField<never>;
}

/**
 * instagram features document from Prismic
 *
 * - **API ID**: `instagram_features`
 * - **Repeatable**: `false`
 * - **Documentation**: https://prismic.io/docs/content-modeling
 *
 * @typeParam Lang - Language API ID of the document.
 */
export type InstagramFeaturesDocument<Lang extends string = string> = prismic.PrismicDocumentWithoutUID<Simplify<InstagramFeaturesDocumentData>, "instagram_features", Lang>;

type PageDocumentDataSlicesSlice = RichTextSlice

/**
 * Content for Page documents
 */
interface PageDocumentData {
	/**
	 * Title field in *Page*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: page.title
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	title: prismic.RichTextField;
	
	/**
	 * Hero image (home page; shown until the video plays; a frame from the video's opening avoids a jump) field in *Page*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: page.hero_image
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	hero_image: prismic.ImageField<never>;
	
	/**
	 * Hero Vimeo ID (home page) field in *Page*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: The number in the video's Vimeo link, e.g. 1092190178. Empty keeps today's video.
	 * - **API ID Path**: page.hero_vimeo_id
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	hero_vimeo_id: prismic.KeyTextField;
	
	/**
	 * Second video image (home page, behind 'View our work'; its video is 'vimeo id for video') field in *Page*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: page.second_hero_image
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	second_hero_image: prismic.ImageField<never>;
	
	/**
	 * vimeo id for video field in *Page*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: page.vimeo_id_for_video
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	vimeo_id_for_video: prismic.KeyTextField;
	
	/**
	 * Slice Zone field in *Page*
	 *
	 * - **Field Type**: Slice Zone
	 * - **Placeholder**: *None*
	 * - **API ID Path**: page.slices[]
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/slices
	 */
	slices: prismic.SliceZone<PageDocumentDataSlicesSlice>;/**
	 * Meta Title field in *Page*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: A title of the page used for social media and search engines
	 * - **API ID Path**: page.meta_title
	 * - **Tab**: SEO & Metadata
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	meta_title: prismic.KeyTextField;
	
	/**
	 * Meta Description field in *Page*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: A brief summary of the page
	 * - **API ID Path**: page.meta_description
	 * - **Tab**: SEO & Metadata
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	meta_description: prismic.KeyTextField;
	
	/**
	 * Meta Image field in *Page*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: page.meta_image
	 * - **Tab**: SEO & Metadata
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	meta_image: prismic.ImageField<never>;
}

/**
 * Page document from Prismic
 *
 * - **API ID**: `page`
 * - **Repeatable**: `true`
 * - **Documentation**: https://prismic.io/docs/content-modeling
 *
 * @typeParam Lang - Language API ID of the document.
 */
export type PageDocument<Lang extends string = string> = prismic.PrismicDocumentWithUID<Simplify<PageDocumentData>, "page", Lang>;

/**
 * Item in *project → the extended team*
 */
export interface ProjectDocumentDataTeamItem {
	/**
	 * name field in *project → the extended team*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: Bob Thompson
	 * - **API ID Path**: project.team[].name
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	name: prismic.KeyTextField;
	
	/**
	 * label field in *project → the extended team*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: Architect
	 * - **API ID Path**: project.team[].label
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	label: prismic.KeyTextField;
}

type ProjectDocumentDataSlicesSlice = RichTextSlice | ContentWidthMediaSlice

/**
 * Content for project documents
 */
interface ProjectDocumentData {
	/**
	 * title field in *project*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: project.title
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	title: prismic.KeyTextField;
	
	/**
	 * preview image field in *project*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: project.preview_image
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	preview_image: prismic.ImageField<never>;
	
	/**
	 * preview vimeo field in *project*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: project.preview_vimeo
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	preview_vimeo: prismic.KeyTextField;
	
	/**
	 * hero image field in *project*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: project.hero_image
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	hero_image: prismic.ImageField<never>;
	
	/**
	 * hero vimeo id field in *project*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: project.hero_vimeo_id
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	hero_vimeo_id: prismic.KeyTextField;
	
	/**
	 * design credit (retired: use the extended team) field in *project*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: project.design
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	design: prismic.KeyTextField;
	
	/**
	 * architect (retired: use the extended team) field in *project*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: project.architect
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	architect: prismic.KeyTextField;
	
	/**
	 * the extended team field in *project*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: project.team[]
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	team: prismic.GroupField<Simplify<ProjectDocumentDataTeamItem>>;
	
	/**
	 * testimonial field in *project*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: project.testimonial
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	testimonial: prismic.KeyTextField;
	
	/**
	 * testimonial attribution field in *project*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: project.testimonial_attribution
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	testimonial_attribution: prismic.KeyTextField;
	
	/**
	 * related one field in *project*
	 *
	 * - **Field Type**: Content Relationship
	 * - **Placeholder**: *None*
	 * - **API ID Path**: project.related_one
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/content-relationship
	 */
	related_one: prismic.ContentRelationshipField<"project">;
	
	/**
	 * related two field in *project*
	 *
	 * - **Field Type**: Content Relationship
	 * - **Placeholder**: *None*
	 * - **API ID Path**: project.related_two
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/content-relationship
	 */
	related_two: prismic.ContentRelationshipField<"project">;
	
	/**
	 * preview title field in *project*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: project.preview_title
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	preview_title: prismic.KeyTextField;
	
	/**
	 * Slice Zone field in *project*
	 *
	 * - **Field Type**: Slice Zone
	 * - **Placeholder**: *None*
	 * - **API ID Path**: project.slices[]
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/slices
	 */
	slices: prismic.SliceZone<ProjectDocumentDataSlicesSlice>;/**
	 * Meta Title field in *project*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: A title of the page used for social media and search engines
	 * - **API ID Path**: project.meta_title
	 * - **Tab**: SEO & Metadata
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	meta_title: prismic.KeyTextField;
	
	/**
	 * Meta Description field in *project*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: A brief summary of the page
	 * - **API ID Path**: project.meta_description
	 * - **Tab**: SEO & Metadata
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	meta_description: prismic.KeyTextField;
	
	/**
	 * Meta Image field in *project*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: project.meta_image
	 * - **Tab**: SEO & Metadata
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	meta_image: prismic.ImageField<never>;
}

/**
 * project document from Prismic
 *
 * - **API ID**: `project`
 * - **Repeatable**: `true`
 * - **Documentation**: https://prismic.io/docs/content-modeling
 *
 * @typeParam Lang - Language API ID of the document.
 */
export type ProjectDocument<Lang extends string = string> = prismic.PrismicDocumentWithUID<Simplify<ProjectDocumentData>, "project", Lang>;

/**
 * Item in *ownerTestimonials → testimonial*
 */
export interface TestimonialsDocumentDataTestimonialsItem {
	/**
	 * testimonial field in *ownerTestimonials → testimonial*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: testimonials.testimonials[].testimonial
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	testimonial: prismic.KeyTextField;
	
	/**
	 * attribution field in *ownerTestimonials → testimonial*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: testimonials.testimonials[].attribution
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	attribution: prismic.KeyTextField;
	
	/**
	 * attribution subheader field in *ownerTestimonials → testimonial*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: testimonials.testimonials[].attribution_subheader
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	attribution_subheader: prismic.KeyTextField;
	
	/**
	 * image field in *ownerTestimonials → testimonial*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: testimonials.testimonials[].image
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	image: prismic.ImageField<never>;
}

type TestimonialsDocumentDataSlicesSlice = never

/**
 * Content for ownerTestimonials documents
 */
interface TestimonialsDocumentData {
	/**
	 * testimonial field in *ownerTestimonials*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: testimonials.testimonials[]
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	testimonials: prismic.GroupField<Simplify<TestimonialsDocumentDataTestimonialsItem>>;
	
	/**
	 * Slice Zone field in *ownerTestimonials*
	 *
	 * - **Field Type**: Slice Zone
	 * - **Placeholder**: *None*
	 * - **API ID Path**: testimonials.slices[]
	 * - **Tab**: Main
	 * - **Documentation**: https://prismic.io/docs/slices
	 */
	slices: prismic.SliceZone<TestimonialsDocumentDataSlicesSlice>;/**
	 * Meta Title field in *ownerTestimonials*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: A title of the page used for social media and search engines
	 * - **API ID Path**: testimonials.meta_title
	 * - **Tab**: SEO & Metadata
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	meta_title: prismic.KeyTextField;
	
	/**
	 * Meta Description field in *ownerTestimonials*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: A brief summary of the page
	 * - **API ID Path**: testimonials.meta_description
	 * - **Tab**: SEO & Metadata
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	meta_description: prismic.KeyTextField;
	
	/**
	 * Meta Image field in *ownerTestimonials*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: testimonials.meta_image
	 * - **Tab**: SEO & Metadata
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	meta_image: prismic.ImageField<never>;
}

/**
 * ownerTestimonials document from Prismic
 *
 * - **API ID**: `testimonials`
 * - **Repeatable**: `false`
 * - **Documentation**: https://prismic.io/docs/content-modeling
 *
 * @typeParam Lang - Language API ID of the document.
 */
export type TestimonialsDocument<Lang extends string = string> = prismic.PrismicDocumentWithoutUID<Simplify<TestimonialsDocumentData>, "testimonials", Lang>;

export type AllDocumentTypes = AboutDocument | ContractorTestimonialsDocument | FormRepliesDocument | GalleryDocument | InstagramFeaturesDocument | PageDocument | ProjectDocument | TestimonialsDocument;

/**
 * Primary content in *ContentWidthMedia → single → Primary*
 */
export interface ContentWidthMediaSliceDefaultPrimary {
	/**
	 * image field in *ContentWidthMedia → single → Primary*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: content_width_media.default.primary.image
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	image: prismic.ImageField<never>;
	
	/**
	 * vimeo id field in *ContentWidthMedia → single → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: content_width_media.default.primary.vimeo_id
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	vimeo_id: prismic.KeyTextField;
	
	/**
	 * image aspect field in *ContentWidthMedia → single → Primary*
	 *
	 * - **Field Type**: Select
	 * - **Placeholder**: *None*
	 * - **Default Value**: 16:9
	 * - **API ID Path**: content_width_media.default.primary.image_aspect
	 * - **Documentation**: https://prismic.io/docs/fields/select
	 */
	image_aspect: prismic.SelectField<"16:9" | "4:3" | "3:2" | "1:1" | "none", "filled">;
	
	/**
	 * show as player (controls and sound) field in *ContentWidthMedia → single → Primary*
	 *
	 * - **Field Type**: Boolean
	 * - **Placeholder**: *None*
	 * - **Default Value**: false
	 * - **API ID Path**: content_width_media.default.primary.show_as_player
	 * - **Documentation**: https://prismic.io/docs/fields/boolean
	 */
	show_as_player: prismic.BooleanField;
}

/**
 * single variation for ContentWidthMedia Slice
 *
 * - **API ID**: `default`
 * - **Description**: Default
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type ContentWidthMediaSliceDefault = prismic.SharedSliceVariation<"default", Simplify<ContentWidthMediaSliceDefaultPrimary>, never>;

/**
 * Primary content in *ContentWidthMedia → two col → Primary*
 */
export interface ContentWidthMediaSliceTwoColPrimary {
	/**
	 * image_one field in *ContentWidthMedia → two col → Primary*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: content_width_media.twoCol.primary.image_one
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	image_one: prismic.ImageField<never>;
	
	/**
	 * vimeo id one field in *ContentWidthMedia → two col → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: content_width_media.twoCol.primary.vimeo_id_one
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	vimeo_id_one: prismic.KeyTextField;
	
	/**
	 * text one (instead of image one) field in *ContentWidthMedia → two col → Primary*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: A few lines of context, shown instead of this column's image and video. Italics show in light blue.
	 * - **API ID Path**: content_width_media.twoCol.primary.text_one
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	text_one: prismic.RichTextField;
	
	/**
	 * image two field in *ContentWidthMedia → two col → Primary*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: content_width_media.twoCol.primary.image_two
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	image_two: prismic.ImageField<never>;
	
	/**
	 * vimeo id two field in *ContentWidthMedia → two col → Primary*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: content_width_media.twoCol.primary.vimeo_id_two
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	vimeo_id_two: prismic.KeyTextField;
	
	/**
	 * text two (instead of image two) field in *ContentWidthMedia → two col → Primary*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: A few lines of context, shown instead of this column's image and video. Italics show in light blue.
	 * - **API ID Path**: content_width_media.twoCol.primary.text_two
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	text_two: prismic.RichTextField;
	
	/**
	 * image aspect field in *ContentWidthMedia → two col → Primary*
	 *
	 * - **Field Type**: Select
	 * - **Placeholder**: *None*
	 * - **Default Value**: 9:16
	 * - **API ID Path**: content_width_media.twoCol.primary.image_aspect
	 * - **Documentation**: https://prismic.io/docs/fields/select
	 */
	image_aspect: prismic.SelectField<"9:16" | "1:1" | "3:4" | "2:3", "filled">;
	
	/**
	 * show as player (controls and sound) field in *ContentWidthMedia → two col → Primary*
	 *
	 * - **Field Type**: Boolean
	 * - **Placeholder**: *None*
	 * - **Default Value**: false
	 * - **API ID Path**: content_width_media.twoCol.primary.show_as_player
	 * - **Documentation**: https://prismic.io/docs/fields/boolean
	 */
	show_as_player: prismic.BooleanField;
}

/**
 * two col variation for ContentWidthMedia Slice
 *
 * - **API ID**: `twoCol`
 * - **Description**: Default
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type ContentWidthMediaSliceTwoCol = prismic.SharedSliceVariation<"twoCol", Simplify<ContentWidthMediaSliceTwoColPrimary>, never>;

/**
 * Slice variation for *ContentWidthMedia*
 */
type ContentWidthMediaSliceVariation = ContentWidthMediaSliceDefault | ContentWidthMediaSliceTwoCol

/**
 * ContentWidthMedia Shared Slice
 *
 * - **API ID**: `content_width_media`
 * - **Description**: ContentWidthMedia
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type ContentWidthMediaSlice = prismic.SharedSlice<"content_width_media", ContentWidthMediaSliceVariation>;

/**
 * Primary content in *RichText → Default → Primary*
 */
export interface RichTextSliceDefaultPrimary {
	/**
	 * Content field in *RichText → Default → Primary*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: Lorem ipsum...
	 * - **API ID Path**: rich_text.default.primary.content
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	content: prismic.RichTextField;
}

/**
 * Default variation for RichText Slice
 *
 * - **API ID**: `default`
 * - **Description**: RichText
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type RichTextSliceDefault = prismic.SharedSliceVariation<"default", Simplify<RichTextSliceDefaultPrimary>, never>;

/**
 * Slice variation for *RichText*
 */
type RichTextSliceVariation = RichTextSliceDefault

/**
 * RichText Shared Slice
 *
 * - **API ID**: `rich_text`
 * - **Description**: RichText
 * - **Documentation**: https://prismic.io/docs/slices
 */
export type RichTextSlice = prismic.SharedSlice<"rich_text", RichTextSliceVariation>;

declare module "@prismicio/client" {
	interface CreateClient {
		(repositoryNameOrEndpoint: string, options?: prismic.ClientConfig): prismic.Client<AllDocumentTypes>;
	}
	
	interface CreateWriteClient {
		(repositoryNameOrEndpoint: string, options: prismic.WriteClientConfig): prismic.WriteClient<AllDocumentTypes>;
	}
	
	interface CreateMigration {
		(): prismic.Migration<AllDocumentTypes>;
	}
	
	namespace Content {
		export type {
			AboutDocument,
			AboutDocumentData,
			ContractorTestimonialsDocument,
			ContractorTestimonialsDocumentData,
			ContractorTestimonialsDocumentDataTestimonialsItem,
			ContractorTestimonialsDocumentDataSlicesSlice,
			FormRepliesDocument,
			FormRepliesDocumentData,
			FormRepliesDocumentDataRepliesItem,
			GalleryDocument,
			GalleryDocumentData,
			GalleryDocumentDataSlicesSlice,
			InstagramFeaturesDocument,
			InstagramFeaturesDocumentData,
			InstagramFeaturesDocumentDataFeatureItem,
			InstagramFeaturesDocumentDataSlicesSlice,
			PageDocument,
			PageDocumentData,
			PageDocumentDataSlicesSlice,
			ProjectDocument,
			ProjectDocumentData,
			ProjectDocumentDataTeamItem,
			ProjectDocumentDataSlicesSlice,
			TestimonialsDocument,
			TestimonialsDocumentData,
			TestimonialsDocumentDataTestimonialsItem,
			TestimonialsDocumentDataSlicesSlice,
			AllDocumentTypes,
			ContentWidthMediaSlice,
			ContentWidthMediaSliceDefaultPrimary,
			ContentWidthMediaSliceTwoColPrimary,
			ContentWidthMediaSliceVariation,
			ContentWidthMediaSliceDefault,
			ContentWidthMediaSliceTwoCol,
			RichTextSlice,
			RichTextSliceDefaultPrimary,
			RichTextSliceVariation,
			RichTextSliceDefault
		}
	}
}