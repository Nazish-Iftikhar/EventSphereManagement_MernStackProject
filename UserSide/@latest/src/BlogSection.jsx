
import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const BlogSection = () => {
  const [VisibleBlogs, setVisibleBlogs] = useState(9);

  const blogData = {
    leftColumn: {
      topRow: [
        {
          id: 1,
          image: '/img/blog/blog-1.jpg',
          tag: 'Foody',
          title: "Google's AI Assistant Aims to Transcend the Smart Speaker",
          date: '19th May, 2019',
          link: '/blog-details'
        },
        {
          id: 2,
          image: '/img/blog/blog-2.jpg',
          tag: 'Foody',
          title: 'Free Classifiends Using Them To Promote',
          date: '19th May, 2019',
          link: '/blog-details'
        }
      ],
      middleItem: {
        id: 4,
        image: '/img/blog/blog-4.jpg',
        tag: 'Business',
        title: '"Inspired By Modiji, Will Make Biopic": BJP\'s Ravi Kishan',
        date: '19th May, 2019',
        link: '/blog-details',
        isLarge: true
      },
      bottomRow: [
        {
          id: 7,
          image: '/img/blog/blog-7.jpg',
          tag: 'Foody',
          title: 'The ZenBook With a Touchpad That Lights Up',
          date: '19th May, 2019',
          link: '/blog-details'
        },
        {
          id: 8,
          image: '/img/blog/blog-8.jpg',
          tag: 'Foody',
          title: 'Is the Detel Posh a Posh Speaker?',
          date: '19th May, 2019',
          link: '/blog-details'
        }
      ]
    },
    rightColumn: {
      topItem: {
        id: 3,
        image: '/img/blog/blog-3.jpg',
        tag: 'Marketing',
        title: 'Lok Sabha Elections 2019 - In BJP, Only \'Tai\' Can Admonish Me: PM Modi On Sumitra Mahajan',
        date: '19th May, 2019',
        link: '/blog-details',
        isLarge: true
      },
      middleRow: [
        {
          id: 5,
          image: '/img/blog/blog-5.jpg',
          tag: 'Design',
          title: 'The Biggest Stories Of January 06, 2019',
          date: '19th May, 2019',
          link: '/blog-details'
        },
        {
          id: 6,
          image: '/img/blog/blog-6.jpg',
          tag: 'UX/UI',
          title: 'Alexa Can Now Show You Things!',
          date: '19th May, 2019',
          link: '/blog-details'
        }
      ],
      bottomItem: {
        id: 9,
        image: '/img/blog/blog-9.jpg',
        tag: 'Marketing',
        title: '"Still Waiting For BJP To Make Me Chief Minister": Goa Assembly Speaker',
        date: '19th May, 2019',
        link: '/blog-details',
        isLarge: true
      }
    }
  };

  const handleLoadMore = () => {
    setVisibleBlogs(prev => prev + 3);
    alert('Loading more blog posts...');
  };

  return (
    <>
      {/* Breadcrumb Section Begin */}
      <section className="breadcrumb-section">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="breadcrumb-text">
                <h2>News Latest</h2>
                <div className="bt-option">
                  <Link to="/">Home</Link>
                  <span>Our Blogs</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Breadcrumb Section End */}

      {/* Blog Section Begin */}
      <section className="blog-section spad">
        <div className="container">
          <div className="row">
            {/* Left Column */}
            <div className="col-lg-6">
              {/* Top Row - Two Small Blog Items */}
              <div className="row">
                {blogData.leftColumn.topRow.map(item => (
                  <div key={item.id} className="col-md-6">
                    <div 
                      className="blog-item set-bg" 
                      style={{ backgroundImage: `url(${item.image})` }}
                    >
                      <div className="bi-tag bg-gradient2">{item.tag}</div>
                      <div className="bi-text">
                        <h5><Link to={item.link}>{item.title}</Link></h5>
                        <span><i className="fa fa-clock-o"></i> {item.date}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Middle Large Blog Item */}
              <div 
                className="blog-item set-bg large-item" 
                style={{ backgroundImage: `url(${blogData.leftColumn.middleItem.image})` }}
              >
                <div className="bi-tag bg-gradient2">{blogData.leftColumn.middleItem.tag}</div>
                <div className="bi-text">
                  <h3><Link to={blogData.leftColumn.middleItem.link}>{blogData.leftColumn.middleItem.title}</Link></h3>
                  <span><i className="fa fa-clock-o"></i> {blogData.leftColumn.middleItem.date}</span>
                </div>
              </div>

              {/* Bottom Row - Two Small Blog Items */}
              <div className="row">
                {blogData.leftColumn.bottomRow.map(item => (
                  <div key={item.id} className="col-md-6">
                    <div 
                      className="blog-item set-bg" 
                      style={{ backgroundImage: `url(${item.image})` }}
                    >
                      <div className="bi-tag bg-gradient2">{item.tag}</div>
                      <div className="bi-text">
                        <h5><Link to={item.link}>{item.title}</Link></h5>
                        <span><i className="fa fa-clock-o"></i> {item.date}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column */}
            <div className="col-lg-6">
              {/* Top Large Blog Item */}
              <div 
                className="blog-item set-bg large-item" 
                style={{ backgroundImage: `url(${blogData.rightColumn.topItem.image})` }}
              >
                <div className="bi-tag bg-gradient2">{blogData.rightColumn.topItem.tag}</div>
                <div className="bi-text">
                  <h3><Link to={blogData.rightColumn.topItem.link}>{blogData.rightColumn.topItem.title}</Link></h3>
                  <span><i className="fa fa-clock-o"></i> {blogData.rightColumn.topItem.date}</span>
                </div>
              </div>

              {/* Middle Row - Two Small Blog Items */}
              <div className="row">
                {blogData.rightColumn.middleRow.map(item => (
                  <div key={item.id} className="col-md-6">
                    <div 
                      className="blog-item set-bg" 
                      style={{ backgroundImage: `url(${item.image})` }}
                    >
                      <div className="bi-tag bg-gradient2">{item.tag}</div>
                      <div className="bi-text">
                        <h5><Link to={item.link}>{item.title}</Link></h5>
                        <span><i className="fa fa-clock-o"></i> {item.date}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Bottom Large Blog Item */}
              <div 
                className="blog-item set-bg" 
                style={{ backgroundImage: `url(${blogData.rightColumn.bottomItem.image})` }}
              >
                <div className="bi-tag bg-gradient2">{blogData.rightColumn.bottomItem.tag}</div>
                <div className="bi-text">
                  <h3><Link to={blogData.rightColumn.bottomItem.link}>{blogData.rightColumn.bottomItem.title}</Link></h3>
                  <span><i className="fa fa-clock-o"></i> {blogData.rightColumn.bottomItem.date}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Load More Button */}
          <div className="load-more blog-more">
            <a 
              href="#" 
              className="primary-btn"
              onClick={(e) => {
                e.preventDefault();
                handleLoadMore();
              }}
            >
              Load More
            </a>
          </div>
        </div>
      </section>
      {/* Blog Section End */}
    </>
  );
};

export default BlogSection;