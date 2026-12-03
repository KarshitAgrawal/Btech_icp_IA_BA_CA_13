import mongoose from "mongoose";
const {
  Schema,
  model
} = mongoose;
const id = Schema.Types.ObjectId;
const opts = {
  timestamps: true
};
export const User = model("User", new Schema({
  name: String,
  email: {
    type: String,
    unique: true
  },
  passwordHash: {
    type: String,
    select: false
  },
  sessionVersion: {
    type: Number,
    default: 0
  },
  role: {
    type: String,
    default: "USER"
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, opts));
export const Template = model("Template", new Schema({
  key: {
    type: String,
    unique: true
  },
  name: String,
  description: String,
  previewImage: String,
  supportedOccasions: [String],
  defaultPalette: [String],
  fonts: [String],
  isActive: {
    type: Boolean,
    default: true
  }
}, opts));
export const Asset = model("Asset", new Schema({
  ownerId: {
    type: id,
    index: true
  },
  publicId: {
    type: String,
    unique: true
  },
  type: String,
  url: String,
  w: Number,
  h: Number,
  duration: Number,
  bytes: Number,
  format: String,
  sample: Boolean
}, opts));
export const Page = model("Page", new Schema({
  ownerId: {
    type: id,
    index: true
  },
  slug: {
    type: String,
    unique: true,
    sparse: true
  },
  status: {
    type: String,
    default: "DRAFT"
  },
  occasion: String,
  customOccasionLabel: String,
  occasionDate: String,
  revealAt: Date,
  recipient: {
    name: String,
    nickname: String,
    relation: String,
    age: Number
  },
  from: String,
  language: String,
  messages: [String],
  memories: [{
    _id: false,
    title: String,
    date: String,
    description: String,
    mediaId: String
  }],
  media: [new Schema({
    id: String,
    type: String,
    url: String,
    publicId: String,
    w: Number,
    h: Number,
    duration: Number,
    caption: String,
    order: Number
  }, {
    _id: false
  })],
  theme: {
    templateId: String,
    accent: String,
    font: String,
    music: String,
    decorations: [String]
  },
  settings: {
    passwordHash: String,
    wishesWall: Boolean,
    showViews: Boolean
  },
  retiredMedia: [new Schema({
    id: String,
    type: String,
    publicId: String
  }, {
    _id: false
  })],
  ogImageUrl: String,
  thumbnailUrl: String
}, {
  ...opts,
  optimisticConcurrency: true
}));
export const Wish = model("Wish", new Schema({
  pageId: {
    type: id,
    index: true
  },
  name: String,
  message: String,
  emoji: String,
  ipHash: String,
  isHidden: {
    type: Boolean,
    default: false
  }
}, opts));
const visitor = new Schema({
  pageId: id,
  visitorId: String,
  lastSeen: Date
}, opts);
visitor.index({
  pageId: 1,
  visitorId: 1
}, {
  unique: true
});
export const Visitor = model("Visitor", visitor);
const quota = new Schema({
  pageId: id,
  ipHash: String,
  times: [Date]
});
quota.index({
  pageId: 1,
  ipHash: 1
}, {
  unique: true
});
export const Quota = model("WishQuota", quota);
export const View = model("View", new Schema({
  pageId: {
    type: id,
    index: true
  },
  visitorId: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
}));
