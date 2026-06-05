// ** Type import
import { VerticalNavItemsType } from 'src/@core/layouts/types'

const navigation = (): VerticalNavItemsType => {
  return [
    {
      title: 'Dashboard',
      path: '/dashboard',
      icon: 'tabler:smart-home'
    },
    {
      title: 'Banner',
      path: '/banner/banner-list',
      icon: 'uil:book-reader'
    },
    {
      title: 'Order',
      path: '/order/order-list',
      icon: 'uil:book-reader'
    },
    {
      title: 'Transaction',
      path: '/transactionlist',
      icon: 'uil:book-reader'
    },
    {
      title: 'Cart List',
      path: '/cart',
      icon: 'uil:book-reader'
    },
    {
      title: 'Wish List',
      path: '/wishlist',
      icon: 'uil:book-reader'
    },
    {
      title: 'Users',
      path: '/user-master/user-list',
      icon: 'tabler:users'
    },
    {
      title: 'Static Pages',
      path: '/static-pages/static-page-list',
      icon: 'tabler:file'
    },
    {
      title: 'Approval Request',
      path: '/approval-request',
      icon: 'eos-icons:pull-request-outlined'
    },
    {
      title: 'Inquiry',
      path: '/inquiry',
      icon: 'tabler:users'
    },
    {
      title: 'Loose Diamond',
      icon: 'fluent-mdl2:product-variant',
      children: [
        { title: 'Bulk upload', path: '/product/loose-diamond-bulk-upload/' },
        { title: 'Small Diamonds', path: '/product/small-diamonds' }
      ]
    },
    {
      title: 'Master',
      icon: 'mdi:message-reply-outline',
      children: [
        {
          title: 'Preference',
          path: '/attribute/preference'
        },
        {
          title: 'Category Master',
          path: '/attribute/category/category-master'
        },
        {
          title: 'Setting Style',
          path: '/attribute/setting-style'
        },
        {
          title: 'Tags',
          path: '/attribute/tags'
        },
        {
          title: 'Brand',
          path: '/attribute/brand'
        },
        {
          title: 'Tax',
          path: '/attribute/tax'
        },
        {
          title: 'Metal',
          children: [
            {
              title: 'Carat Master',
              path: '/attribute/Metal/Carat-Master'
            },
            {
              title: 'Metal Tone',
              path: '/attribute/Metal/metal-tone'
            },
            {
              title: 'Metal Master',
              path: '/attribute/Metal/Metal-Master'
            }
          ]
        },
        {
          title: 'Stone',
          children: [
            {
              title: 'Stone',
              path: '/attribute/stone/stone'
            },
            {
              title: 'Stone Carat',
              path: '/attribute/stone/stone-carat'
            },
            {
              title: 'Stone Shape',
              path: '/attribute/stone/stone-shape'
            }
          ]
        },
        {
          title: 'Diamond',
          children: [
            {
              title: 'Diamond Cut',
              path: '/attribute/diamond/diamond-cut'
            },
            {
              title: 'Diamond Color',
              path: '/attribute/diamond/diamond-color'
            },
            {
              title: 'Diamond Process',
              path: '/attribute/diamond/diamond-process'
            },
            {
              title: 'Diamond Clarity',
              path: '/attribute/diamond/diamond-clarity'
            },
            {
              title: 'Diamond Certificate',
              path: '/attribute/diamond/diamond-certificate'
            }
          ]
        },
        {
          title: 'Item',
          children: [
            {
              title: 'Item Size Master',
              path: '/attribute/item/Item-Size-Master'
            },
            {
              title: 'Item Length Master',
              path: '/attribute/item/Item-Length-Master'
            }
          ]
        },
        {
          title: 'Loose Diamond Master',
          icon: 'fluent-mdl2:product-variant',
          children: [
            {
              title: 'Fluorescence',
              children: [
                {
                  title: 'Fluorescence Intensity',
                  path: '/attribute/fluorescence/fluorescenceIntensity'
                },
                {
                  title: 'Fluorescence Color',
                  path: '/attribute/fluorescence/fluorescenceColor'
                }
              ]
            },
            {
              title: 'Fancy Color',
              children: [
                {
                  title: 'Fancy Color',
                  path: '/attribute/fancyColor/fancyColor'
                },
                {
                  title: 'Fancy Color Intensity',
                  path: '/attribute/fancyColor/fancyColorIntensity'
                },
                {
                  title: 'Fancy Color Overtone',
                  path: '/attribute/fancyColor/fancyColorOvertone'
                }
              ]
            },
            {
              title: 'Girdle',
              children: [
                {
                  title: 'Girdle Thin',
                  path: '/attribute/girdle/girdleThin'
                },
                {
                  title: 'Girdle Thick',
                  path: '/attribute/girdle/girdleThick'
                },
                {
                  title: 'Girdle Condition',
                  path: '/attribute/girdle/girdleCondition'
                }
              ]
            },
            {
              title: 'Pair',
              children: [
                {
                  title: 'Pair',
                  path: '/attribute/pair/pair'
                },
                {
                  title: 'Pair Separable',
                  path: '/attribute/pair/pairSeparable'
                },
                {
                  title: 'Pair Stock',
                  path: '/attribute/pair/pairStock'
                }
              ]
            },
            {
              title: 'Inclusion',
              children: [
                {
                  title: 'Center Inclusion',
                  path: '/attribute/inclusion/centerInclusion'
                },
                {
                  title: 'Black Inclusion',
                  path: '/attribute/inclusion/blackInclusion'
                }
              ]
            },
            {
              title: 'lab',
              children: [
                {
                  title: 'lab',
                  path: '/attribute/lab/lab'
                },
                {
                  title: 'lab Location',
                  path: '/attribute/lab/labLocation'
                }
              ]
            },

            {
              title: 'Parcel Stones',
              path: '/attribute/parcelStones'
            },
            {
              title: 'Availability',
              path: '/attribute/availability'
            },
            {
              title: 'Polish',
              path: '/attribute/polish'
            },
            {
              title: 'Symmetry',
              path: '/attribute/symmetry'
            },
            {
              title: 'Culet Condition',
              path: '/attribute/culetCondition'
            },
            {
              title: 'Laser Inscription',
              path: '/attribute/laserInscription'
            },
            {
              title: 'Cert Comment',
              path: '/attribute/certComment'
            },
            {
              title: 'Time To Location',
              path: '/attribute/timetolocation'
            },
            {
              title: 'Trade Show',
              path: '/attribute/tradeShow'
            },
            {
              title: 'Shade',
              path: '/attribute/shade'
            },
            {
              title: 'Report Type',
              path: '/attribute/reportType'
            },
            {
              title: 'Milky',
              path: '/attribute/milky'
            },
            {
              title: 'BGM',
              path: '/attribute/bgm'
            },
            {
              title: 'H & A',
              path: '/attribute/handA'
            },
            {
              title: 'Growth Type',
              path: '/attribute/growthType'
            },
            {
              title: 'Country',
              path: '/location-master/country-master'
            },
            {
              title: 'State',
              path: '/location-master/state-master'
            },
            {
              title: 'City',
              path: '/location-master/city-master'
            }
          ]
        }
      ]
    },

    {
      title: 'Concierge',
      children: [
        {
          title: 'Jewelry Concierge',
          path: '/concierge/jewelryconcierge'
        },
        {
          title: 'Diamond Concierge',
          path: '/concierge/diamondconcierge'
        }
      ]
    },

    {
      title: 'Roles & Permissions',
      icon: 'tabler:settings-2',
      children: [
        {
          title: 'Roles',
          path: '/roles-permission/roles'
        },
        {
          title: 'User Management',
          path: '/roles-permission/permission'
        }
      ]
    }
  ]
}

export default navigation
