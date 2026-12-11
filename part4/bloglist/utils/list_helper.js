const dummy = (blogs) => {
    return 1
}

const totalLikes = (blogs) => {
    return blogs.reduce((sum, blog) => sum + blog.likes, 0)
}

const favoriteBlog = (blogs) => {
    if (blogs.length === 0 ) return null

    return blogs.reduce((fav,blog) => 
        blog.likes > fav.likes?blog:fav
    )
}

const mostBlogs = (blogs) => {
    if(blogs.length === 0) return null

    const counts={}
    blogs.forEach((blog) => {
        counts[blog.author]=(counts[blog.author] || 0)+1
    })

    let topAuthor = null
    let maxBlogs = 0
    for (const [author, count] of Object.entries(counts)) {
        if(count>maxBlogs){
            maxBlogs = count
            topAuthor=author
        }
    }

    return { author: topAuthor, blogs:maxBlogs }
}

const mostLikes = (blogs) => {
    if (blogs.length === 0) return null

    const likesByAuthor = {}
    blogs.forEach((blog) => {
        likesByAuthor[blog.author] = (likesByAuthor[blog.author] || 0 )+blog.likes
    })

    let topAuthor = null
    let maxLikes = -1
    for(const [author, likes] of Object.entries(likesByAuthor)){
        if(likes>maxLikes){
            maxLikes = likes
            topAuthor=author
        }
    }
    return {author: topAuthor, likes: maxLikes}


    
}

module.exports = {
        dummy,
        totalLikes,
        favoriteBlog,
        mostBlogs,
        mostLikes,
}